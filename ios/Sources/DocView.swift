import SwiftUI
import WebKit

/// Export scenára z ponuky: robí ho editor (web/app.js) podľa `action`, rovnako ako na Macu.
enum ExportAct: String, Identifiable {
    case pdf, docx, lite
    var id: String { rawValue }
    var title: String { self == .pdf ? "Export PDF" : self == .docx ? "Export Word" : "Scenár lite" }
}

/// Dokument sa číta PRIAMO zo súboru .rundown (nie z exportovaných PDF) a kreslí sa rovnakým kódom ako PDF na Macu (Resources/doc.html).
/// Najprv sa ukáže verzia uložená v telefóne, na pozadí sa stiahne nová.
struct DocView: View {
    let dav: Dav
    let path: String
    let title: String
    let kind: String                // scen | dispo | pres | log
    var tools: AnyView? = nil
    var edit = false                // ťuknutím do textu sa dá prepísať a uloží sa to do súboru
    @AppStorage("docDesign.scen") private var scen = "modern"
    @AppStorage("docDesign.dispo") private var dispo = "modern"
    @StateObject private var store = EditStore()
    @State private var drawn = false
    @State private var export: ExportAct?
    @State private var err = ""
    @ObservedObject private var lic = Licence.shared

    /// id dokumentu zo súboru (rovnaké ako v appke na Macu)
    private var project: String {
        guard let t = store.text, let o = try? JSONSerialization.jsonObject(with: Data(t.utf8)) as? [String: Any], let id = o["id"] as? String else { return path }
        return id
    }
    private var locked: Bool {
        guard kind == "dispo", store.text != nil else { return false }
        let a = lic.access(.dispo, project)
        return a == .offer || a == .locked
    }

    var body: some View {
        Group {
            if locked { PaywallView(module: .dispo, project: project) }
            else if path.isEmpty { Text("Dokument nemá súbor .rundown.").foregroundColor(.secondary).padding() }
            else if let t = store.text, err.isEmpty {
                RundownWeb(text: t, kind: kind, design: kind == "dispo" ? dispo : scen, store: edit ? store : nil, failed: { err = $0 }, done: { drawn = true })
                    .ignoresSafeArea(.container, edges: .bottom)
                    .overlay { if !drawn { ProgressView("Načítavam…") } }
            }
            else if !err.isEmpty || !store.err.isEmpty { Text(err.isEmpty ? store.err : err).foregroundColor(.red).multilineTextAlignment(.center).padding() }
            else { ProgressView("Načítavam…") }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .overlay(alignment: .bottom) {
            if !store.note.isEmpty { Text(store.note).font(.footnote.weight(.semibold)).multilineTextAlignment(.center).padding(.horizontal, 16).padding(.vertical, 10).glass(Capsule()).padding(20) }
        }
        .navigationTitle(title)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .navigationBarTrailing) { if kind != "pres" { designs } }
            ToolbarItem(placement: .navigationBarTrailing) {
                if edit && !locked { NavigationLink { DocEditorScreen(dav: dav, path: path, title: title) } label: { Image(systemName: "square.and.pencil") }.accessibilityLabel("Celý editor") }
            }
            ToolbarItem(placement: .navigationBarTrailing) { if let t = tools { t } }
            ToolbarItem(placement: .navigationBarTrailing) {
                if edit && kind == "scen" && !path.isEmpty {
                    Menu {
                        Button { export = .pdf } label: { Label("PDF", systemImage: "doc.richtext") }
                        Button { export = .docx } label: { Label("Word (.docx) / Pages", systemImage: "doc.text") }
                        Button { export = .lite } label: { Label("Scenár lite (PDF)", systemImage: "list.bullet.rectangle") }
                    }
                    label: { Image(systemName: "square.and.arrow.up") }.accessibilityLabel("Export")
                }
            }
        }
        .sheet(item: $export) { act in
            NavigationView {
                DocEditorScreen(dav: dav, path: path, title: act.title, tools: AnyView(Button("Hotovo") { export = nil }), action: act.rawValue)
            }.navigationViewStyle(.stack)
        }
        .task(id: path) { await store.load(dav, path) }
    }

    private var designs: some View {
        Menu {
            if kind == "dispo" {
                Picker("Dizajn", selection: $dispo) { Text("Štandard").tag("standard"); Text("Moderný").tag("modern") }
            } else {
                Picker("Dizajn", selection: $scen) { Text("Klasický").tag("classic"); Text("Štandard").tag("standard"); Text("Moderný").tag("modern") }
            }
        } label: { Image(systemName: "paintbrush") }.accessibilityLabel("Dizajn")
    }
}

/// Obsah dokumentu a jeho úpravy. Úprava sa zapíše do ČERSTVO načítaného súboru, takže zmeny z Macu ostanú.
/// Keď nie je internet, úpravy počkajú v telefóne a zapíšu sa pri ďalšom otvorení.
@MainActor
final class EditStore: ObservableObject {
    @Published var text: String?
    @Published var note = ""
    @Published var err = ""
    private var dav: Dav?
    private var path = ""
    private var queue: Task<Void, Never>?
    private var noteNo = 0

    private var key: String { "edits:" + (dav?.server ?? "") + "/" + path }
    private var waiting: [[String: String]] {
        get { UserDefaults.standard.array(forKey: key) as? [[String: String]] ?? [] }
        set { if newValue.isEmpty { UserDefaults.standard.removeObject(forKey: key) } else { UserDefaults.standard.set(newValue, forKey: key) } }
    }

    func load(_ d: Dav, _ p: String) async {
        dav = d; path = p
        guard !p.isEmpty else { return }
        await queue?.value
        if text == nil, let c = d.cached(p) { text = String(data: c, encoding: .utf8) }
        do {
            guard let s = String(data: try await d.get(p), encoding: .utf8) else { throw DavError.parse }
            if waiting.isEmpty { if s != text { text = s } } else { flush(with: nil) }
        } catch { if text == nil && !Task.isCancelled { err = error.localizedDescription } }
    }

    /// Zápisy idú po jednom za sebou.
    func flush(with web: WKWebView?) {
        let before = queue
        let task = UIApplication.shared.beginBackgroundTask(expirationHandler: nil)
        queue = Task { @MainActor in
            await before?.value
            await write(web)
            UIApplication.shared.endBackgroundTask(task)
        }
    }

    func add(_ op: [String: String], _ web: WKWebView?) {
        waiting = waiting + [op]
        engine = web ?? engine
        flush(with: web)
    }

    private var engine: WKWebView?

    private func write(_ web: WKWebView?) async {
        let ops = waiting
        guard let d = dav, let w = web ?? engine, !ops.isEmpty else { return }
        do {
            guard let cur = String(data: try await d.get(path), encoding: .utf8),
                  let out = try await w.callAsyncJavaScript("return rdApply(text, ops)", arguments: ["text": cur, "ops": ops], in: nil, contentWorld: .page) as? String else { throw DavError.parse }
            try await d.put(path, Data(out.utf8))
            waiting = Array(waiting.dropFirst(ops.count))
            if waiting.isEmpty { text = out }
            say("Uložené")
        } catch { say("Neuložené – zapíše sa, keď bude internet.") }
    }

    private func say(_ s: String) {
        note = s; noteNo += 1
        let n = noteNo
        Task { try? await Task.sleep(nanoseconds: s == "Uložené" ? 1_500_000_000 : 5_000_000_000); if n == noteNo { note = "" } }
    }
}

struct RundownWeb: UIViewRepresentable {
    let text: String
    let kind: String
    let design: String
    let store: EditStore?
    let failed: (String) -> Void
    let done: () -> Void

    func makeCoordinator() -> Box { Box() }

    func makeUIView(context: Context) -> WKWebView {
        let cfg = WKWebViewConfiguration()
        cfg.userContentController.add(context.coordinator, name: "edit")
        let v = WKWebView(frame: .zero, configuration: cfg)
        context.coordinator.store = store
        context.coordinator.web = v
        v.isOpaque = false; v.backgroundColor = .clear; v.scrollView.backgroundColor = .clear
        v.navigationDelegate = context.coordinator
        context.coordinator.next = self
        if let u = Bundle.main.url(forResource: "doc", withExtension: "html") { v.loadFileURL(u, allowingReadAccessTo: u.deletingLastPathComponent()) }
        else { DispatchQueue.main.async { failed("V appke chýba súbor na zobrazenie dokumentov.") } }
        return v
    }

    func updateUIView(_ v: WKWebView, context: Context) {
        context.coordinator.next = self
        context.coordinator.draw(v)
    }

    /// Odchod z obrazovky: rozpísaný text sa ešte uloží.
    static func dismantleUIView(_ v: WKWebView, coordinator: Box) {
        v.evaluateJavaScript("if (document.activeElement) document.activeElement.blur()") { _, _ in
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { v.configuration.userContentController.removeScriptMessageHandler(forName: "edit") }
        }
    }

    final class Box: NSObject, WKNavigationDelegate, WKScriptMessageHandler {
        var next: RundownWeb?
        var store: EditStore?
        weak var web: WKWebView?
        func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) {
            guard let o = m.body as? [String: String], let w = m.webView else { return }
            Task { @MainActor in store?.add(o, w) }
        }
        private var ready = false
        private var done = ("", "", "")

        func draw(_ v: WKWebView) {
            guard ready, let n = next, done != (n.text, n.kind, n.design) else { return }
            done = (n.text, n.kind, n.design)
            v.callAsyncJavaScript("return rdShow(text, kind, design, edit)", arguments: ["text": n.text, "kind": n.kind, "design": n.design, "edit": n.store != nil], in: nil, in: .page) { r in
                if case .success = r { n.done() }
                if case .failure(let e) = r {
                    let m = (e as NSError).userInfo["WKJavaScriptExceptionMessage"] as? String ?? e.localizedDescription
                    n.failed("Dokument sa nepodarilo zobraziť: \(m)")
                }
            }
        }

        func webView(_ v: WKWebView, didFinish navigation: WKNavigation!) { ready = true; draw(v) }

        /// iOS pri nedostatku pamäte zruší proces stránky → načítať znova
        func webViewWebContentProcessDidTerminate(_ v: WKWebView) { ready = false; done = ("", "", ""); v.reload() }

        /// odkazy (videá, mapy, web) sa otvárajú mimo appky
        func webView(_ v: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            if a.navigationType == .linkActivated || a.targetFrame == nil {
                if let u = a.request.url, ["http", "https", "mailto", "tel"].contains(u.scheme?.lowercased() ?? "") { UIApplication.shared.open(u) }
                decisionHandler(.cancel); return
            }
            decisionHandler(.allow)
        }
    }
}
