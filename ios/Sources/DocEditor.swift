import SwiftUI
import WebKit
import UIKit

/// Scenár, dispozície a prezentácia sa v iPhone otvárajú v TOM ISTOM editore ako na Macu (web/index.html), takže vyzerajú rovnako a dajú sa upraviť.
/// Most `Host` (web/host.js, vetva RD_ONE): súbor sa číta a zapisuje do cloudu; čo medzitým zmenil Mac, sa zlúči.
struct DocEditorScreen: View {
    let dav: Dav
    let path: String
    let title: String
    var tools: AnyView? = nil
    var action: String? = nil       // „lite“ = po otvorení rovno Scenár lite
    @State private var err = ""

    var body: some View {
        Group {
            if path.isEmpty { Text("Dokument nemá súbor .rundown.").foregroundColor(.secondary).padding() }
            else if !err.isEmpty { Text(err).foregroundColor(.red).multilineTextAlignment(.center).padding() }
            else { EditorWeb(dav: dav, path: path, action: action, failed: { err = $0 }).ignoresSafeArea(.container, edges: .bottom) }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .navigationTitle(title)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar(.hidden, for: .tabBar)
        .toolbar { ToolbarItem(placement: .navigationBarTrailing) { if let t = tools { t } } }
    }
}

struct EditorWeb: UIViewRepresentable {
    let dav: Dav
    let path: String
    var action: String? = nil
    let failed: (String) -> Void

    func makeCoordinator() -> Bridge { let b = Bridge(dav: dav, path: path); b.action = action; return b }

    func makeUIView(context: Context) -> WKWebView {
        let c = context.coordinator
        let cfg = WKWebViewConfiguration()
        cfg.userContentController.add(WeakBridge(c), name: "host")
        cfg.userContentController.addUserScript(WKUserScript(source: "window.RD_ONE = true;", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        cfg.dataDetectorTypes = []
        let web = WKWebView(frame: .zero, configuration: cfg)
        web.isOpaque = false
        web.backgroundColor = .systemBackground
        web.scrollView.backgroundColor = .systemBackground
        web.navigationDelegate = c
        web.uiDelegate = c
        c.web = web
        if let u = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "web") { web.loadFileURL(u, allowingReadAccessTo: u.deletingLastPathComponent()) }
        else { DispatchQueue.main.async { failed("V appke chýba editor dokumentov.") } }
        return web
    }

    func updateUIView(_ v: WKWebView, context: Context) {}

    /// Zatvorenie obrazovky: rozpísané zmeny sa ešte uložia (web view ostane v pamäti, kým zápis neskončí).
    static func dismantleUIView(_ v: WKWebView, coordinator: Bridge) { coordinator.flush() }
}

/// Aby WKUserContentController nedržal most navždy.
private final class WeakBridge: NSObject, WKScriptMessageHandler {
    weak var target: EditorWeb.Bridge?
    init(_ t: EditorWeb.Bridge) { target = t }
    func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) { target?.receive(m) }
}

extension EditorWeb {
    @MainActor
    final class Bridge: NSObject, WKNavigationDelegate, WKUIDelegate {
        let dav: Dav
        let path: String
        var action: String?
        var web: WKWebView?
        private var away: NSObjectProtocol?
        private var makers: [PDFMaker] = []
        /// kľúče a heslá nepatria do nastavení appky, iba do Kľúčenky
        private static let secret: Set<String> = ["ai", "groq", "talent", "vimeo", "google", "serp", "mapy"]

        init(dav: Dav, path: String) {
            self.dav = dav; self.path = path
            super.init()
            away = NotificationCenter.default.addObserver(forName: UIApplication.didEnterBackgroundNotification, object: nil, queue: .main) { [weak self] _ in
                Task { @MainActor in self?.flush() }
            }
        }
        deinit { if let a = away { NotificationCenter.default.removeObserver(a) } }

        func flush() {
            guard let w = web else { return }
            let task = UIApplication.shared.beginBackgroundTask(expirationHandler: nil)
            w.callAsyncJavaScript("if (window.App) await App.flush()", arguments: [:], in: nil, in: .page) { _ in
                _ = self; _ = w
                UIApplication.shared.endBackgroundTask(task)
            }
        }

        func receive(_ m: WKScriptMessage) {
            guard let b = m.body as? [String: Any], let id = b["id"] as? Int, let cmd = b["cmd"] as? String else { return }
            let a = b["args"] as? [String: Any] ?? [:]
            Task { @MainActor in
                do { reply(id, true, try await handle(cmd, a)) }
                catch { reply(id, false, error.localizedDescription) }
            }
        }

        private func reply(_ id: Int, _ ok: Bool, _ value: Any?) {
            var json = "null"
            if let v = value, let d = try? JSONSerialization.data(withJSONObject: v, options: [.fragmentsAllowed]), let s = String(data: d, encoding: .utf8) { json = s }
            web?.evaluateJavaScript("Host._reply(\(id), \(ok), \(json))", completionHandler: nil)
        }

        private var draftKey: String { "draft:" + dav.server + "/" + path }

        private func text(_ d: Data) throws -> String {
            guard let s = String(data: d, encoding: .utf8) else { throw DavError.parse }
            return s
        }

        private func sharedPath(_ name: Any?) throws -> String {
            let parts = (name as? String ?? "").split(separator: "/").map(String.init).filter { !$0.hasPrefix("..") }
            if parts.isEmpty { throw DavError.badURL }
            return dav.root + "/" + parts.joined(separator: "/")
        }

        private func handle(_ cmd: String, _ a: [String: Any]) async throws -> Any? {
            switch cmd {
            case "load":
                let data: Data
                do { data = try await dav.get(path) }
                catch { guard let c = dav.cached(path) else { throw error }; data = c }
                var out = ["text": try text(data), "name": (path as NSString).lastPathComponent, "path": path]
                if let d = UserDefaults.standard.string(forKey: draftKey) { out["draft"] = d }
                if let a = action { out["action"] = a; action = nil }
                return out
            case "read":
                return try text(try await dav.get(path))
            case "write":
                try await dav.put(path, Data((a["text"] as? String ?? "").utf8))
                UserDefaults.standard.removeObject(forKey: draftKey)
                return true
            case "draft":
                UserDefaults.standard.set(a["text"] as? String ?? "", forKey: draftKey)
                return true
            case "sharedRead":
                let p = try sharedPath(a["name"])
                do { return try text(try await dav.get(p)) } catch DavError.http(let c) where c == 404 { return nil }
            case "sharedWrite":
                let p = try sharedPath(a["name"])
                var dir = ""
                for part in p.split(separator: "/").dropLast() { dir += (dir.isEmpty ? "" : "/") + part; try await dav.mkcol(dir) }
                try await dav.put(p, Data((a["text"] as? String ?? "").utf8))
                return true
            case "prefGet":
                let key = a["key"] as? String ?? ""
                if key == "nc" {                         // prihlásenie z párovania (kvôli fotkám z cloudu)
                    let pair = String(data: Data(base64Encoded: String(dav.auth.dropFirst(6))) ?? Data(), encoding: .utf8) ?? ""
                    let pass = pair.split(separator: ":", maxSplits: 1, omittingEmptySubsequences: false).dropFirst().first.map(String.init) ?? ""
                    return ["server": dav.server, "user": dav.user, "key": pass, "type": "nextcloud"]
                }
                let s = Self.secret.contains(key) ? Keychain.load(account: "ed." + key) : UserDefaults.standard.string(forKey: "rd.ed." + key)
                guard let d = s?.data(using: .utf8) else { return nil }
                return try? JSONSerialization.jsonObject(with: d, options: [.fragmentsAllowed])
            case "prefSet":
                let key = a["key"] as? String ?? ""
                if key == "nc" || key == "ncSync" { return nil }
                var s: String? = nil
                if let v = a["value"], !(v is NSNull), let d = try? JSONSerialization.data(withJSONObject: v, options: [.fragmentsAllowed]) { s = String(data: d, encoding: .utf8) }
                if Self.secret.contains(key) { if let s = s { Keychain.save(s, account: "ed." + key) } else { Keychain.delete(account: "ed." + key) } }
                else { UserDefaults.standard.set(s, forKey: "rd.ed." + key) }
                if key == "licence" { Licence.shared.reload() }
                return nil
            case "http":
                guard let u = URL(string: a["url"] as? String ?? ""), ["http", "https"].contains(u.scheme?.lowercased() ?? "") else { throw DavError.badURL }
                var r = URLRequest(url: u, timeoutInterval: 120)
                r.httpMethod = a["method"] as? String ?? "GET"
                for (k, v) in a["headers"] as? [String: String] ?? [:] { r.setValue(v, forHTTPHeaderField: k) }
                if let b = a["base64"] as? String, let d = Data(base64Encoded: b) { r.httpBody = d }
                else if let b = a["body"] as? String { r.httpBody = Data(b.utf8) }
                let (d, resp) = try await URLSession.shared.data(for: r)
                let h = resp as? HTTPURLResponse
                return ["status": h?.statusCode ?? 0, "text": String(data: d, encoding: .utf8) ?? "", "base64": d.base64EncodedString(),
                        "type": h?.value(forHTTPHeaderField: "Content-Type") ?? "", "url": h?.url?.absoluteString ?? ""] as [String: Any]
            case "owned":
                await Licence.shared.refresh()
                return Licence.shared.owned.compactMap { PaidModule(rawValue: $0)?.product }
            case "buy":
                guard let m = PaidModule.allCases.first(where: { $0.product == a["product"] as? String }) else { throw LicError.missing }
                return try await Licence.shared.buy(m)
            case "restore":
                await Licence.shared.restore()
                return true
            case "openUrl":
                if let u = URL(string: a["url"] as? String ?? "") { open(u) }
                return nil
            case "copy":
                UIPasteboard.general.string = a["text"] as? String ?? ""
                return nil
            case "paste":
                return UIPasteboard.general.string ?? ""
            case "exportFile":
                var data = Data((a["text"] as? String ?? "").utf8)
                if let b = a["base64"] as? String, let d = Data(base64Encoded: b) { data = d }
                share(a["name"] as? String ?? "export", data)
                return true
            case "exportPdf", "renderPdf":
                let maker = PDFMaker(html: a["html"] as? String ?? "", watermark: a["watermark"] as? String ?? "", footer: a["footer"] as? String ?? "",
                                     links: a["links"] as? [[String: Any]] ?? [], slides: a["slides"] as? Bool ?? false)
                makers.append(maker)
                let data: Data? = await withCheckedContinuation { c in maker.make { c.resume(returning: $0) } }
                makers.removeAll { $0 === maker }
                guard let d = data else { throw DavError.parse }
                if cmd == "renderPdf" { return d.base64EncodedString() }
                share(a["name"] as? String ?? "dokument.pdf", d)
                return true
            default:
                return nil
            }
        }

        private func open(_ u: URL) {
            if ["http", "https", "mailto", "tel"].contains(u.scheme?.lowercased() ?? "") { UIApplication.shared.open(u) }
        }

        private var top: UIViewController? {
            var t = web?.window?.rootViewController
            while let p = t?.presentedViewController { t = p }
            return t
        }

        private func share(_ name: String, _ data: Data) {
            let url = FileManager.default.temporaryDirectory.appendingPathComponent(name.replacingOccurrences(of: "/", with: "-"))
            try? data.write(to: url)
            guard let t = top else { return }
            let vc = UIActivityViewController(activityItems: [url], applicationActivities: nil)
            if let pop = vc.popoverPresentationController { pop.sourceView = t.view; pop.sourceRect = CGRect(x: t.view.bounds.maxX - 60, y: 60, width: 1, height: 1) }
            t.present(vc, animated: true)
        }

        // MARK: odkazy sa otvárajú mimo appky, dialógy editora

        func webView(_ v: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            if a.targetFrame?.isMainFrame != false, let u = a.request.url, ["http", "https", "mailto", "tel"].contains(u.scheme?.lowercased() ?? "") {
                open(u); decisionHandler(.cancel); return
            }
            decisionHandler(.allow)
        }
        /// iOS pri nedostatku pamäte zruší proces stránky → načítať znova
        func webViewWebContentProcessDidTerminate(_ v: WKWebView) { v.reload() }

        func webView(_ v: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
            let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
            if let t = top { t.present(a, animated: true) } else { completionHandler() }
        }
        func webView(_ v: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
            let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            a.addAction(UIAlertAction(title: "Zrušiť", style: .cancel) { _ in completionHandler(false) })
            a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
            if let t = top { t.present(a, animated: true) } else { completionHandler(false) }
        }
    }
}
