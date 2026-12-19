import SwiftUI
import WebKit
import UIKit
import UniformTypeIdentifiers

/// Hosts the shared editor (web/index.html) and answers its Host bridge calls:
/// JS → window.webkit.messageHandlers.host.postMessage({id, cmd, args}); Swift → Host._reply(id, ok, value).
struct WebEditor: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator(self) }

    func makeUIView(context: Context) -> WKWebView {
        let cfg = WKWebViewConfiguration()
        cfg.userContentController.add(WeakHandler(context.coordinator), name: "host")
        let ver = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? ""
        let build = Bundle.main.infoDictionary?["CFBundleVersion"] as? String ?? "0"
        cfg.userContentController.addUserScript(WKUserScript(source: "window.RD_APP = {version: '\(ver)', build: \(Int(build) ?? 0)};", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        cfg.dataDetectorTypes = []
        let web = WKWebView(frame: .zero, configuration: cfg)
        web.isOpaque = false
        web.backgroundColor = .systemBackground
        web.scrollView.backgroundColor = .systemBackground
        web.navigationDelegate = context.coordinator
        web.uiDelegate = context.coordinator
        if #available(iOS 16.4, *) { web.isInspectable = true }
        context.coordinator.web = web
        if let dir = Bundle.main.url(forResource: "web", withExtension: nil) {
            web.loadFileURL(dir.appendingPathComponent("index.html"), allowingReadAccessTo: dir)
        }
        Theme.apply(to: web)
        return web
    }

    func updateUIView(_ web: WKWebView, context: Context) { context.coordinator.parent = self }

    final class Coordinator: NSObject, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {
        var parent: WebEditor
        weak var web: WKWebView?
        private var pdf: PDFMaker?
        private var pdfs: [PDFMaker] = []

        init(_ p: WebEditor) { parent = p; super.init(); NotificationCenter.default.addObserver(forName: Workspace.openedNotification, object: nil, queue: .main) { [weak self] _ in self?.web?.evaluateJavaScript("location.reload()", completionHandler: nil) } }

        // ---- bridge ----
        func userContentController(_ uc: WKUserContentController, didReceive message: WKScriptMessage) {
            guard let body = message.body as? [String: Any], let id = body["id"] as? Int, let cmd = body["cmd"] as? String else { return }
            let args = body["args"] as? [String: Any] ?? [:]
            handle(cmd, args) { [weak self] ok, value in self?.reply(id, ok, value) }
        }

        private func reply(_ id: Int, _ ok: Bool, _ value: Any?) {
            var json = "null"
            if let v = value, let d = try? JSONSerialization.data(withJSONObject: v, options: [.fragmentsAllowed]), let s = String(data: d, encoding: .utf8) { json = s }
            DispatchQueue.main.async { self.web?.evaluateJavaScript("Host._reply(\(id), \(ok ? "true" : "false"), \(json))", completionHandler: nil) }
        }

        private func handle(_ cmd: String, _ a: [String: Any], _ done: @escaping (Bool, Any?) -> Void) {
            switch cmd {
            case "load":
                if let p = Workspace.current, let t = Archive.readAny(p) {
                    done(true, ["text": t, "name": (p as NSString).lastPathComponent, "path": p] as [String: Any])
                } else {
                    Workspace.current = nil
                    done(true, ["text": "", "isNew": true, "browse": true] as [String: Any])
                }
            case "save":
                let ok = Archive.saveCurrent(text: a["text"] as? String ?? "", title: a["title"] as? String ?? "", base: a["base"] as? String ?? "", show: a["show"] as? String ?? "")
                done(ok, ok ? true : "Scenár sa nepodarilo uložiť.")
            case "libTree":
                DispatchQueue.global(qos: .userInitiated).async { let t = Archive.libTree(); done(true, t) }
            case "openHere":
                let p = a["path"] as? String ?? ""
                if let t = Archive.readAny(p) { Workspace.current = p; done(true, ["text": t, "name": (p as NSString).lastPathComponent, "path": p] as [String: Any]) }
                else { done(false, "Súbor sa nepodarilo otvoriť (možno ešte nie je stiahnutý z cloudu).") }
            case "newHere":
                Workspace.current = nil; done(true, true)
            case "libCreate":
                if Archive.libCreate(name: a["name"] as? String ?? "", color: a["color"] as? String ?? "") { done(true, true) } else { done(false, "Knižnicu sa nepodarilo založiť.") }
            case "exportFile":
                let name = a["name"] as? String ?? "export"
                var data = Data()
                if let t = a["text"] as? String { data = Data(t.utf8) } else if let b = a["base64"] as? String, let d = Data(base64Encoded: b) { data = d }
                share(name: name, data: data); done(true, true)
            case "exportPdf":
                let maker = PDFMaker(html: a["html"] as? String ?? "", watermark: a["watermark"] as? String ?? "", footer: a["footer"] as? String ?? "", links: a["links"] as? [[String: Any]] ?? [], slides: a["slides"] as? Bool ?? false)
                pdf = maker
                maker.make { [weak self] data in
                    guard let self = self else { return }
                    if let d = data { self.share(name: a["name"] as? String ?? "scenar.pdf", data: d); done(true, true) } else { done(false, "PDF sa nepodarilo vytvoriť.") }
                    self.pdf = nil
                }
            case "renderPdf":
                let maker2 = PDFMaker(html: a["html"] as? String ?? "", watermark: a["watermark"] as? String ?? "", footer: a["footer"] as? String ?? "", links: a["links"] as? [[String: Any]] ?? [], slides: a["slides"] as? Bool ?? false)
                pdfs.append(maker2)
                maker2.make { [weak self] data in
                    if let d = data { done(true, d.base64EncodedString()) } else { done(false, "PDF sa nepodarilo vytvoriť.") }
                    self?.pdfs.removeAll { $0 === maker2 }
                }
            case "http":
                Net.request(a) { ok, value in done(ok, value) }
            case "openUrl":
                if let s = a["url"] as? String, let u = URL(string: s) { UIApplication.shared.open(u) }
                done(true, nil)
            case "prefGet":
                let key = "rd.\(a["key"] as? String ?? "")"
                if let s = UserDefaults.standard.string(forKey: key), let d = s.data(using: .utf8), let v = try? JSONSerialization.jsonObject(with: d, options: [.fragmentsAllowed]) { done(true, v) } else { done(true, nil) }
            case "prefSet":
                let k = a["key"] as? String ?? ""
                if let v = a["value"], let d = try? JSONSerialization.data(withJSONObject: v, options: [.fragmentsAllowed]) {
                    UserDefaults.standard.set(String(data: d, encoding: .utf8), forKey: "rd.\(k)")
                }
                if k == "theme", let web = web { Theme.apply(to: web) }
                done(true, nil)
            case "copy":
                UIPasteboard.general.string = a["text"] as? String ?? ""; done(true, nil)
            case "paste":
                done(true, UIPasteboard.general.string ?? "")
            case "archiveList":
                done(true, Archive.list())
            case "archiveRead":
                if let t = Archive.read(a["path"] as? String ?? "") { done(true, t) } else { done(false, "Súbor sa nedá prečítať.") }
            case "archiveSave":
                if let f = Archive.save(name: a["name"] as? String ?? "Scenar", text: a["text"] as? String ?? "", replace: a["replace"] as? Bool ?? false, show: a["show"] as? String ?? "") { done(true, ["path": f]) } else { done(false, "Uloženie do archívu zlyhalo.") }
            case "sharedRead":
                done(true, Archive.sharedRead(a["name"] as? String ?? ""))
            case "sharedWrite":
                done(Archive.sharedWrite(a["name"] as? String ?? "", text: a["text"] as? String ?? ""), nil)
            case "archivePick":
                Archive.pick { name in done(true, name) }
            default:
                done(false, "Neznámy príkaz \(cmd)")
            }
        }

        private func share(name: String, data: Data) {
            let url = FileManager.default.temporaryDirectory.appendingPathComponent(name.replacingOccurrences(of: "/", with: "-"))
            try? data.write(to: url)
            DispatchQueue.main.async {
                guard let top = UIApplication.shared.topController() else { return }
                let vc = UIActivityViewController(activityItems: [url], applicationActivities: nil)
                if let pop = vc.popoverPresentationController { pop.sourceView = top.view; pop.sourceRect = CGRect(x: top.view.bounds.maxX - 60, y: 60, width: 1, height: 1) }
                top.present(vc, animated: true)
            }
        }

        // ---- links open in Safari, JS dialogs ----
        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            if let u = action.request.url, let s = u.scheme, ["http", "https", "mailto"].contains(s) {
                UIApplication.shared.open(u); decisionHandler(.cancel); return
            }
            decisionHandler(.allow)
        }
        func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
            let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
            if let top = UIApplication.shared.topController() { top.present(a, animated: true) } else { completionHandler() }
        }
        func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
            let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            a.addAction(UIAlertAction(title: "Zrušiť", style: .cancel) { _ in completionHandler(false) })
            a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
            if let top = UIApplication.shared.topController() { top.present(a, animated: true) } else { completionHandler(false) }
        }
    }
}

/// Archive of past episodes: .rundown files in a folder the user picks once (e.g. iCloud Drive › Rundown Companion,
/// kept as a security-scoped bookmark) plus the app's own Documents folder.
enum Archive {
    private static let key = "rd.archiveFolder"
    private static var picker: FolderPicker?

    static func folder() -> URL? {
        guard let d = UserDefaults.standard.data(forKey: key) else { return nil }
        var stale = false
        guard let u = try? URL(resolvingBookmarkData: d, options: [], relativeTo: nil, bookmarkDataIsStale: &stale) else { return nil }
        if stale, u.startAccessingSecurityScopedResource() {
            if let nd = try? u.bookmarkData() { UserDefaults.standard.set(nd, forKey: key) }
            u.stopAccessingSecurityScopedResource()
        }
        return u
    }
    static var documents: URL { FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0] }

    private static func scan(_ dir: URL, depth: Int, into out: inout [URL]) {
        let fm = FileManager.default
        guard let items = try? fm.contentsOfDirectory(at: dir, includingPropertiesForKeys: [.isDirectoryKey], options: [.skipsHiddenFiles]) else { return }
        for u in items {
            if (try? u.resourceValues(forKeys: [.isDirectoryKey]).isDirectory) == true { if depth < 5 { scan(u, depth: depth + 1, into: &out) } }
            else if u.pathExtension.lowercased() == "rundown" { out.append(u) }
        }
    }
    static func list() -> [[String: Any]] {
        var urls: [URL] = []
        if let f = folder(), f.startAccessingSecurityScopedResource() {
            defer { f.stopAccessingSecurityScopedResource() }
            // iCloud files that are not downloaded yet
            if let items = try? FileManager.default.contentsOfDirectory(at: f, includingPropertiesForKeys: nil) {
                for u in items where u.lastPathComponent.hasSuffix(".icloud") { try? FileManager.default.startDownloadingUbiquitousItem(at: u) }
            }
            scan(f, depth: 0, into: &urls)
        }
        scan(documents, depth: 0, into: &urls)
        return urls.map { u in
            let m = (try? u.resourceValues(forKeys: [.contentModificationDateKey]).contentModificationDate)?.timeIntervalSince1970 ?? 0
            return ["path": u.path, "name": u.deletingPathExtension().lastPathComponent, "mtime": m * 1000, "needsRead": true, "folder": u.deletingLastPathComponent().lastPathComponent, "archived": u.path.contains("/ARCHIVE/") || u.path.contains("/03 Archive/")]
        }
    }
    static func read(_ path: String) -> String? {
        let f = folder(); let ok = f?.startAccessingSecurityScopedResource() ?? false
        defer { if ok { f?.stopAccessingSecurityScopedResource() } }
        var out: String?
        NSFileCoordinator().coordinate(readingItemAt: URL(fileURLWithPath: path), options: [], error: nil) { u in out = try? String(contentsOf: u, encoding: .utf8) }
        return out
    }
    static func save(name: String, text: String, replace: Bool = false, show: String = "") -> String? {
        let f = folder(); let ok = f?.startAccessingSecurityScopedResource() ?? false
        defer { if ok { f?.stopAccessingSecurityScopedResource() } }
        let lib = show.replacingOccurrences(of: "/", with: "-").replacingOccurrences(of: ":", with: "-").trimmingCharacters(in: .whitespaces)
        // nová štruktúra: 01 LIBRARY/<knižnica>/ARCHIVE, bez relácie 03 Archive
        let base = (ok ? f! : documents)
        let dir = lib.isEmpty ? base.appendingPathComponent("03 Archive", isDirectory: true) : base.appendingPathComponent("01 LIBRARY", isDirectory: true).appendingPathComponent(lib, isDirectory: true).appendingPathComponent("ARCHIVE", isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let clean = name.replacingOccurrences(of: "/", with: "-").replacingOccurrences(of: ":", with: "-")
        var u = dir.appendingPathComponent(clean + ".rundown"); var n = 2
        while !replace && FileManager.default.fileExists(atPath: u.path) { u = dir.appendingPathComponent("\(clean) \(n).rundown"); n += 1 }
        do { try Data(text.utf8).write(to: u, options: .atomic); return u.path } catch { return nil }
    }
    /// small shared files (adresár) next to the scenarios: "adresar.json" or "<RELÁCIA>/adresar.json"
    private static func sharedURL(_ base: URL, _ name: String) -> URL? {
        let parts = name.split(separator: "/").map { String($0).replacingOccurrences(of: ":", with: "-").trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty && !$0.hasPrefix(".") }
        if parts.isEmpty { return nil }
        return parts.reduce(base) { $0.appendingPathComponent($1) }
    }
    static func sharedRead(_ name: String) -> String? {
        let f = folder(); let ok = f?.startAccessingSecurityScopedResource() ?? false
        defer { if ok { f?.stopAccessingSecurityScopedResource() } }
        guard let u = sharedURL(ok ? f! : documents, name) else { return nil }
        let ic = u.deletingLastPathComponent().appendingPathComponent("." + u.lastPathComponent + ".icloud")
        if FileManager.default.fileExists(atPath: ic.path) { try? FileManager.default.startDownloadingUbiquitousItem(at: u) }
        var out: String?
        NSFileCoordinator().coordinate(readingItemAt: u, options: [], error: nil) { x in out = try? String(contentsOf: x, encoding: .utf8) }
        return out
    }
    static func sharedWrite(_ name: String, text: String) -> Bool {
        let f = folder(); let ok = f?.startAccessingSecurityScopedResource() ?? false
        defer { if ok { f?.stopAccessingSecurityScopedResource() } }
        guard let u = sharedURL(ok ? f! : documents, name) else { return false }
        try? FileManager.default.createDirectory(at: u.deletingLastPathComponent(), withIntermediateDirectories: true)
        var res = false
        NSFileCoordinator().coordinate(writingItemAt: u, options: .forReplacing, error: nil) { x in res = (try? Data(text.utf8).write(to: x, options: .atomic)) != nil }
        return res
    }
    static func pick(_ done: @escaping (String?) -> Void) {
        DispatchQueue.main.async {
            guard let top = UIApplication.shared.topController() else { done(nil); return }
            let p = FolderPicker { url in
                if let u = url, u.startAccessingSecurityScopedResource() {
                    if let d = try? u.bookmarkData() { UserDefaults.standard.set(d, forKey: key) }
                    u.stopAccessingSecurityScopedResource()
                    done(u.lastPathComponent)
                } else { done(nil) }
                picker = nil
            }
            picker = p
            let vc = UIDocumentPickerViewController(forOpeningContentTypes: [.folder])
            vc.delegate = p
            top.present(vc, animated: true)
        }
    }
}

final class FolderPicker: NSObject, UIDocumentPickerDelegate {
    let done: (URL?) -> Void
    init(_ d: @escaping (URL?) -> Void) { done = d }
    func documentPicker(_ c: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) { done(urls.first) }
    func documentPickerWasCancelled(_ c: UIDocumentPickerViewController) { done(nil) }
}

/// Avoids a retain cycle between WKUserContentController and the coordinator.
final class WeakHandler: NSObject, WKScriptMessageHandler {
    weak var target: WKScriptMessageHandler?
    init(_ t: WKScriptMessageHandler) { target = t }
    func userContentController(_ uc: WKUserContentController, didReceive message: WKScriptMessage) { target?.userContentController(uc, didReceive: message) }
}

enum Theme {
    static func apply(to web: WKWebView) {
        var t = "auto"
        if let s = UserDefaults.standard.string(forKey: "rd.theme") { t = s.replacingOccurrences(of: "\"", with: "") }
        let style: UIUserInterfaceStyle = t == "dark" ? .dark : t == "light" ? .light : .unspecified
        DispatchQueue.main.async {
            web.overrideUserInterfaceStyle = style
            web.window?.overrideUserInterfaceStyle = style
        }
    }
}

enum Net {
    static func request(_ a: [String: Any], _ done: @escaping (Bool, Any?) -> Void) {
        guard let s = a["url"] as? String, let url = URL(string: s) else { done(false, "Neplatná adresa"); return }
        var r = URLRequest(url: url, timeoutInterval: 120)
        r.httpMethod = a["method"] as? String ?? "GET"
        for (k, v) in a["headers"] as? [String: String] ?? [:] { r.setValue(v, forHTTPHeaderField: k) }
        if let b = a["base64"] as? String, let d = Data(base64Encoded: b) { r.httpBody = d }
        else if let b = a["body"] as? String { r.httpBody = Data(b.utf8) }
        URLSession.shared.dataTask(with: r) { data, resp, err in
            if let err = err { done(false, err.localizedDescription); return }
            let h = resp as? HTTPURLResponse
            let d = data ?? Data()
            done(true, ["status": h?.statusCode ?? 0, "text": String(data: d, encoding: .utf8) ?? "", "base64": d.base64EncodedString(),
                        "type": h?.value(forHTTPHeaderField: "Content-Type") ?? "", "url": h?.url?.absoluteString ?? ""] as [String: Any])
        }.resume()
    }
}

extension UIApplication {
    func topController() -> UIViewController? {
        let scene = connectedScenes.compactMap { $0 as? UIWindowScene }.first { $0.activationState == .foregroundActive } ?? connectedScenes.compactMap { $0 as? UIWindowScene }.first
        var top = scene?.windows.first { $0.isKeyWindow }?.rootViewController ?? scene?.windows.first?.rootViewController
        while let p = top?.presentedViewController { top = p }
        return top
    }
}

/// Aktuálne otvorený scenár (cesta k súboru) – nie je viazaný na dokumentový prehliadač iOS.
enum Workspace {
    static var current: String?
    static let openedNotification = Notification.Name("rdOpened")
    /// .rundown otvorený zvonka (Súbory, AirDrop, „Otvoriť v…“) – ostáva na mieste, prístup sa nechá otvorený
    static func openExternal(_ u: URL) {
        _ = u.startAccessingSecurityScopedResource()
        current = u.path
        NotificationCenter.default.post(name: openedNotification, object: nil)
    }
}

extension Archive {
    /// root = vybraný priečinok projektov (napr. z Nextcloudu), inak Documents
    static func withRoot<T>(_ body: (URL) -> T) -> T {
        let f = folder(); let ok = f?.startAccessingSecurityScopedResource() ?? false
        defer { if ok { f?.stopAccessingSecurityScopedResource() } }
        return body(ok ? f! : documents)
    }

    static func readAny(_ path: String) -> String? {
        withRoot { _ in
            var out: String?
            var err: NSError?
            NSFileCoordinator().coordinate(readingItemAt: URL(fileURLWithPath: path), options: [], error: &err) { u in out = try? String(contentsOf: u, encoding: .utf8) }
            return out
        }
    }

    private static func safe(_ s: String) -> String {
        s.replacingOccurrences(of: "/", with: "-").replacingOccurrences(of: ":", with: "-").trimmingCharacters(in: .whitespacesAndNewlines)
    }

    static func saveCurrent(text: String, title: String, base: String, show: String) -> Bool {
        withRoot { root in
            let fm = FileManager.default
            var target: URL
            if let p = Workspace.current { target = URL(fileURLWithPath: p) }
            else {
                // prvé uloženie nového scenára: 01 LIBRARY/<knižnica>/<scenár>/<súbor>.rundown
                let lib = safe(show).isEmpty ? "Bez relácie" : safe(show)
                let name = safe(title).isEmpty ? "Bez názvu" : safe(title)
                let libDir = root.appendingPathComponent("01 LIBRARY", isDirectory: true).appendingPathComponent(lib, isDirectory: true)
                var dir = libDir.appendingPathComponent(name, isDirectory: true); var n = 2
                while fm.fileExists(atPath: dir.path) { dir = libDir.appendingPathComponent("\(name) \(n)", isDirectory: true); n += 1 }
                try? fm.createDirectory(at: dir, withIntermediateDirectories: true)
                let file = safe(base).isEmpty ? "Scenar" : safe(base)
                target = dir.appendingPathComponent(file + ".rundown")
                Workspace.current = target.path
            }
            var res = false
            var err: NSError?
            NSFileCoordinator().coordinate(writingItemAt: target, options: .forReplacing, error: &err) { x in res = (try? Data(text.utf8).write(to: x, options: .atomic)) != nil }
            return res
        }
    }

    static func libCreate(name: String, color: String) -> Bool {
        let n = safe(name); if n.isEmpty { return false }
        return withRoot { root in
            let d = root.appendingPathComponent("01 LIBRARY", isDirectory: true).appendingPathComponent(n, isDirectory: true)
            for sub in ["", "ARCHIVE", "CASTING"] { try? FileManager.default.createDirectory(at: sub.isEmpty ? d : d.appendingPathComponent(sub), withIntermediateDirectories: true) }
            let meta: [String: Any] = ["format": "rundown-companion-library", "version": 1, "name": n, "color": color, "logo": "", "stars": "", "crew": false, "m": Int(Date().timeIntervalSince1970 * 1000)]
            if let data = try? JSONSerialization.data(withJSONObject: meta, options: [.prettyPrinted]) { try? data.write(to: d.appendingPathComponent("library.json"), options: .atomic) }
            return true
        }
    }

    private static var infoCache: [String: (Double, [String: Any])] = [:]

    private static func scenarioInfo(_ u: URL, mtime: Double) -> [String: Any]? {
        if let c = infoCache[u.path], c.0 == mtime { return c.1 }
        var text: String?
        var err: NSError?
        NSFileCoordinator().coordinate(readingItemAt: u, options: [], error: &err) { x in text = try? String(contentsOf: x, encoding: .utf8) }
        guard let t = text, let d = t.data(using: .utf8), let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any] else { return nil }
        func str(_ k: String) -> String { if let s = o[k] as? String { return s }; if let n = o[k] as? NSNumber { return n.stringValue }; return "" }
        let days = (o["days"] as? [[String: Any]]) ?? []
        var scenes = 0, filled = 0, logs = false
        for dd in days {
            let bl = (dd["blocks"] as? [[String: Any]]) ?? []
            if !bl.isEmpty { filled += 1 }
            for b in bl {
                let ty = b["type"] as? String ?? "scene"
                if ty == "scene" || ty == "tmz" { scenes += 1 }
                if let l = b["log"] as? [Any], !l.isEmpty { logs = true }
            }
        }
        var ep = ""
        if let s = Int(str("season")), let e = Int(str("episode")) { ep = String(format: "S%02dE%02d", s, e) }
        let info: [String: Any] = ["path": u.path, "name": u.deletingPathExtension().lastPathComponent, "mtime": mtime, "id": str("id"), "show": str("show"),
                                   "title": str("title"), "season": str("season"), "episode": str("episode"), "ep": ep, "current": Workspace.current == u.path,
                                   "logs": logs, "days": filled, "scenes": scenes]
        infoCache[u.path] = (mtime, info)
        return info
    }

    static func libTree() -> [[String: Any]] {
        withRoot { root in
            let fm = FileManager.default
            var urls: [URL] = []
            scan(root, depth: 0, into: &urls)
            var libs: [String: [String: Any]] = [:]
            var order: [String] = []
            func lib(_ n: String, _ dir: URL?) -> String {
                let name = n.precomposedStringWithCanonicalMapping, k = name.lowercased()
                if libs[k] == nil {
                    var meta: [String: Any] = ["color": "", "logo": "", "stars": "", "crew": false]
                    if let d = dir, let data = try? Data(contentsOf: d.appendingPathComponent("library.json")), let m = try? JSONSerialization.jsonObject(with: data) as? [String: Any] {
                        meta["color"] = m["color"] as? String ?? ""; meta["stars"] = m["stars"] as? String ?? ""; meta["crew"] = m["crew"] as? Bool ?? false
                    }
                    libs[k] = ["name": name, "path": (dir ?? root).path, "files": [[String: Any]](), "meta": meta]
                    order.append(k)
                }
                return k
            }
            let libRoot = root.appendingPathComponent("01 LIBRARY", isDirectory: true)
            if let items = try? fm.contentsOfDirectory(at: libRoot, includingPropertiesForKeys: [.isDirectoryKey], options: [.skipsHiddenFiles]) {
                for u in items where (try? u.resourceValues(forKeys: [.isDirectoryKey]).isDirectory) == true { _ = lib(u.lastPathComponent, u) }
            }
            var archive: [[String: Any]] = []
            let rootParts = root.standardizedFileURL.pathComponents
            for u in urls {
                let parts = Array(u.standardizedFileURL.pathComponents.dropFirst(rootParts.count))
                if parts.contains("00 SYSTEM") || parts.contains("EXPORT") || parts.contains(".verzie") { continue }
                let m = ((try? u.resourceValues(forKeys: [.contentModificationDateKey]).contentModificationDate)?.timeIntervalSince1970 ?? 0) * 1000
                guard let info = scenarioInfo(u, mtime: m) else { continue }
                if parts.contains("ARCHIVE") || parts.contains("Archív") || parts.contains("03 Archive") { archive.append(info); continue }
                let n = (parts.first == "01 LIBRARY" && parts.count >= 3) ? parts[1] : ((info["show"] as? String).flatMap { $0.isEmpty ? nil : $0 } ?? "Bez relácie")
                let k = lib(n, parts.first == "01 LIBRARY" && parts.count >= 3 ? libRoot.appendingPathComponent(parts[1]) : nil)
                var l = libs[k]!; var f = l["files"] as! [[String: Any]]; f.append(info); l["files"] = f; libs[k] = l
            }
            var out: [[String: Any]] = order.compactMap { libs[$0] }
            for i in out.indices { out[i]["files"] = (out[i]["files"] as! [[String: Any]]).sorted { ($0["mtime"] as? Double ?? 0) > ($1["mtime"] as? Double ?? 0) } }
            out.sort { ($0["name"] as? String ?? "").localizedCompare($1["name"] as? String ?? "") == .orderedAscending }
            out.append(["name": "Archív", "path": root.path, "archive": true, "files": archive.sorted { ($0["mtime"] as? Double ?? 0) > ($1["mtime"] as? Double ?? 0) }])
            return out
        }
    }
}
