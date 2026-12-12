import SwiftUI
import WebKit
import UIKit
import UniformTypeIdentifiers

/// Hosts the shared editor (web/index.html) and answers its Host bridge calls:
/// JS → window.webkit.messageHandlers.host.postMessage({id, cmd, args}); Swift → Host._reply(id, ok, value).
struct WebEditor: UIViewRepresentable {
    @Binding var document: RundownDocument
    let fileName: String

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

        init(_ p: WebEditor) { parent = p }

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
                let t = parent.document.text
                done(true, t.isEmpty ? ["text": "", "isNew": true, "title": parent.fileName] as [String: Any] : ["text": t, "name": parent.fileName] as [String: Any])
            case "save":
                let text = a["text"] as? String ?? ""
                DispatchQueue.main.async { if self.parent.document.text != text { self.parent.document.text = text } ; done(true, true) }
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
