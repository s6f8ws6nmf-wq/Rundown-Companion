import SwiftUI
import WebKit

/// Dokument sa číta PRIAMO zo súboru .rundown (nie z exportovaných PDF) a kreslí sa rovnakým kódom ako PDF na Macu (Resources/doc.html).
/// Najprv sa ukáže verzia uložená v telefóne, na pozadí sa stiahne nová.
struct DocView: View {
    let dav: Dav
    let path: String
    let title: String
    let kind: String                // scen | dispo | pres | log
    var tools: AnyView? = nil
    @AppStorage("docDesign.scen") private var scen = "modern"
    @AppStorage("docDesign.dispo") private var dispo = "modern"
    @State private var text: String?
    @State private var err = ""
    @State private var drawn = false

    var body: some View {
        Group {
            if path.isEmpty { Text("Dokument nemá súbor .rundown.").foregroundColor(.secondary).padding() }
            else if let t = text, err.isEmpty { RundownWeb(text: t, kind: kind, design: kind == "dispo" ? dispo : scen, failed: { err = $0 }, done: { drawn = true }).ignoresSafeArea(edges: .bottom)
                .overlay { if !drawn { ProgressView("Načítavam…") } } }
            else if !err.isEmpty { Text(err).foregroundColor(.red).multilineTextAlignment(.center).padding() }
            else { ProgressView("Načítavam…") }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .navigationTitle(title)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .navigationBarTrailing) { if kind != "pres" { designs } }
            ToolbarItem(placement: .navigationBarTrailing) { if let t = tools { t } }
        }
        .task(id: path) { await load() }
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

    private func load() async {
        guard !path.isEmpty else { return }
        if text == nil, let d = dav.cached(path) { text = String(data: d, encoding: .utf8) }
        do {
            guard let s = String(data: try await dav.get(path), encoding: .utf8) else { throw DavError.parse }
            if s != text { text = s }
        } catch { if text == nil && !Task.isCancelled { err = error.localizedDescription } }
    }
}

struct RundownWeb: UIViewRepresentable {
    let text: String
    let kind: String
    let design: String
    let failed: (String) -> Void
    let done: () -> Void

    func makeCoordinator() -> Box { Box() }

    func makeUIView(context: Context) -> WKWebView {
        let v = WKWebView(frame: .zero)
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

    final class Box: NSObject, WKNavigationDelegate {
        var next: RundownWeb?
        private var ready = false
        private var done = ("", "", "")

        func draw(_ v: WKWebView) {
            guard ready, let n = next, done != (n.text, n.kind, n.design) else { return }
            done = (n.text, n.kind, n.design)
            v.callAsyncJavaScript("return rdShow(text, kind, design)", arguments: ["text": n.text, "kind": n.kind, "design": n.design], in: nil, in: .page) { r in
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
