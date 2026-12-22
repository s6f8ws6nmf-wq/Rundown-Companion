import SwiftUI
import UIKit
import WebKit

// SKÚŠKA: WhatsApp Web priamo v appke (neoficiálne – keď WhatsApp zmení web, prestane to čítať).
// ZMAZANIE: tento súbor + jediný riadok `WAWebButton { … }` v Concept.swift. Nič iné na ňom nezávisí.
// Číta sa iba otvorený chat, iba to, čo sa zobrazilo na obrazovke; nič sa neodosiela ani nepíše do WhatsAppu.

/// Riadok v koncepte: otvorí WhatsApp Web, po „Prevziať“ vráti správy do výberu.
struct WAWebButton: View {
    let done: (WAChat) -> Void
    @State private var open = false
    @State private var result: WAChat?
    var body: some View {
        Button { result = nil; open = true } label: { Label("Načítať z WhatsApp Web (skúška)", systemImage: "globe") }
            .fullScreenCover(isPresented: $open, onDismiss: { if let r = result { result = nil; done(r) } }) { WAWebScreen { result = $0; open = false } }
    }
}

private struct WAWebScreen: View {
    let done: (WAChat?) -> Void
    @StateObject private var web = WAWebModel()
    @State private var help = false
    private let tick = Timer.publish(every: 1, on: .main, in: .common).autoconnect()

    var body: some View {
        NavigationStack {
            WAWebHost(web: web.view).ignoresSafeArea(edges: .bottom)
                .navigationTitle("WhatsApp Web")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) { Button("Zavrieť") { done(nil) } }
                    ToolbarItem(placement: .primaryAction) {
                        Menu {
                            Button { help = true } label: { Label("Ako sa prihlásiť", systemImage: "questionmark.circle") }
                            Button { web.view.reload() } label: { Label("Obnoviť stránku", systemImage: "arrow.clockwise") }
                            Button(role: .destructive) { web.forget() } label: { Label("Odhlásiť a vymazať údaje", systemImage: "rectangle.portrait.and.arrow.right") }
                        } label: { Image(systemName: "ellipsis.circle") }
                    }
                    ToolbarItem(placement: .bottomBar) {
                        Button { web.take { done($0) } } label: { Text(web.count == 0 ? "Otvorte chat" : "Prevziať správy (\(web.count))").bold() }.disabled(web.count == 0)
                    }
                }
                .onReceive(tick) { _ in web.refresh() }
                .alert("Prihlásenie", isPresented: $help) { Button("OK", role: .cancel) {} } message: {
                    Text("Na stránke zvoľte prihlásenie telefónnym číslom a zadajte svoje číslo. Ukáže sa kód. Vo WhatsAppe: Nastavenia › Prepojené zariadenia › Prepojiť zariadenie › Prepojiť číslom a kód zadajte. Potom sa vráťte sem.\n\nV chate posuňte správy, ktoré chcete – appka si pamätá všetko, čo sa zobrazilo. Stránku zväčšíte dvoma prstami.")
                }
                .onAppear { if !UserDefaults.standard.bool(forKey: "waweb.help") { UserDefaults.standard.set(true, forKey: "waweb.help"); help = true } }
        }
    }
}

private struct WAWebHost: UIViewRepresentable {
    let web: WKWebView
    func makeUIView(context: Context) -> WKWebView { web }
    func updateUIView(_ v: WKWebView, context: Context) {}
}

@MainActor
private final class WAWebModel: NSObject, ObservableObject, WKNavigationDelegate {
    @Published var count = 0
    let view: WKWebView

    override init() {
        let c = WKWebViewConfiguration()
        c.defaultWebpagePreferences.preferredContentMode = .desktop
        c.userContentController.addUserScript(WKUserScript(source: WAWebModel.script, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        view = WKWebView(frame: .zero, configuration: c)
        view.customUserAgent = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15"
        super.init()
        view.navigationDelegate = self
        if let u = URL(string: "https://web.whatsapp.com") { view.load(URLRequest(url: u)) }
    }

    // v okne ostáva iba WhatsApp; cudzie odkazy z chatu sa neotvárajú
    func webView(_ webView: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let h = a.request.url?.host ?? ""
        let ok = a.targetFrame?.isMainFrame == false || h.isEmpty || h == "whatsapp.com" || h.hasSuffix(".whatsapp.com")
        decisionHandler(ok ? .allow : .cancel)
    }

    func refresh() {
        view.evaluateJavaScript("window.rdwa ? rdwa.scan() : 0") { [weak self] r, _ in self?.count = r as? Int ?? 0 }
    }

    func take(_ done: @escaping (WAChat) -> Void) {
        view.evaluateJavaScript("window.rdwa ? rdwa.take() : '[]'") { r, _ in
            let list = (try? JSONSerialization.jsonObject(with: Data((r as? String ?? "[]").utf8))) as? [[String: String]] ?? []
            var chat = WAChat(messages: [])
            for m in list {
                let p = WAWebModel.parse(m["pre"] ?? "")
                var x = WAMsg(id: chat.messages.count, who: p.who, date: p.date, text: m["text"] ?? "")
                if let img = m["img"], let c = img.firstIndex(of: ","), let d = Data(base64Encoded: String(img[img.index(after: c)...])) {
                    let name = "web_\(x.id).jpg"; chat.files[name] = d; x.media = [name]
                }
                chat.messages.append(x)
            }
            done(chat)
        }
    }

    /// „[14:03, 22. 12. 2026] Meno: “ → meno a čas.
    static func parse(_ pre: String) -> (who: String, date: Date?) {
        guard let end = pre.firstIndex(of: "]") else { return ("", nil) }
        var who = String(pre[pre.index(after: end)...]).trimmingCharacters(in: .whitespaces)
        if who.hasSuffix(":") { who.removeLast() }
        let head = String(pre[..<end])
        func nums(_ pattern: String) -> [Int] {
            guard let r = head.range(of: pattern, options: .regularExpression) else { return [] }
            return head[r].split { !$0.isNumber }.compactMap { Int($0) }
        }
        let t = nums(#"\d{1,2}:\d{2}"#), d = nums(#"\d{1,2}[./]\s?\d{1,2}[./]\s?\d{4}"#)
        guard d.count == 3 else { return (who, nil) }
        var day = d[0], month = d[1]
        if month > 12 { swap(&day, &month) }
        var hour = t.first ?? 0
        let low = head.lowercased()
        if low.contains("pm") || low.contains("p.m") || low.contains("odp") { if hour < 12 { hour += 12 } }
        else if (low.contains("am") || low.contains("a.m")) && hour == 12 { hour = 0 }
        return (who, Calendar.current.date(from: DateComponents(year: d[2], month: month, day: day, hour: hour, minute: t.count > 1 ? t[1] : 0)))
    }

    func forget() {
        let store = view.configuration.websiteDataStore
        store.fetchDataRecords(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes()) { all in
            store.removeData(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes(), for: all.filter { $0.displayName.contains("whatsapp") }) { [weak self] in
                self?.count = 0; self?.view.reload()
            }
        }
    }

    /// Zbiera správy otvoreného chatu. WhatsApp drží na stránke len okolie obrazovky, preto sa priebežne ukladajú.
    static let script = #"""
    (function () {
      var m = document.querySelector('meta[name=viewport]') || document.head.appendChild(document.createElement('meta'));
      m.name = 'viewport'; m.content = 'width=900';
      var chat = '', order = [], by = {};
      function txt(n) {
        if (n.nodeType === 3) return n.nodeValue;
        if (n.nodeName === 'IMG') return n.getAttribute('alt') || '';
        if (n.nodeName === 'BR') return '\n';
        var s = ''; for (var c = n.firstChild; c; c = c.nextSibling) s += txt(c);
        return s;
      }
      function photo(row) {
        var imgs = row.querySelectorAll('img[src^="blob:"]');
        for (var i = 0; i < imgs.length; i++) {
          var g = imgs[i]; if (!g.complete || g.naturalWidth < 200) continue;
          try {
            var k = Math.min(1, 1600 / Math.max(g.naturalWidth, g.naturalHeight)), c = document.createElement('canvas');
            c.width = g.naturalWidth * k; c.height = g.naturalHeight * k; c.getContext('2d').drawImage(g, 0, 0, c.width, c.height);
            return c.toDataURL('image/jpeg', 0.88);
          } catch (e) {}
        }
        return '';
      }
      function scan() {
        var main = document.querySelector('#main'); if (!main) return order.length;
        var head = main.querySelector('header span[dir="auto"]'), name = head ? head.textContent : '';
        if (name !== chat) { chat = name; order = []; by = {}; }
        var rows = main.querySelectorAll('div[data-id]');
        if (!rows.length) rows = main.querySelectorAll('[data-pre-plain-text]');
        var at = -1;
        for (var i = 0; i < rows.length; i++) {
          var row = rows[i];
          var box = row.hasAttribute('data-pre-plain-text') ? row : row.querySelector('[data-pre-plain-text]');
          var pre = box ? box.getAttribute('data-pre-plain-text') : '', text = '';
          if (box) { var t = box.querySelectorAll('span.selectable-text, [data-testid="selectable-text"]'); if (t.length) text = txt(t[t.length - 1]).trim(); }
          var img = photo(row), id = row.getAttribute('data-id') || pre + text;
          if (!text && !img) continue;
          var k = order.indexOf(id);
          if (k >= 0) { at = k; if (img) by[id].img = img; if (text.length > by[id].text.length) by[id].text = text; }
          else { order.splice(++at, 0, id); by[id] = { pre: pre, text: text, img: img }; }
        }
        return order.length;
      }
      window.rdwa = { scan: scan, take: function () { scan(); return JSON.stringify(order.map(function (id) { return by[id]; })); } };
    })();
    """#
}
