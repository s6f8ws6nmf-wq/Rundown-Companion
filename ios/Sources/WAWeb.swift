import SwiftUI
import UIKit
import WebKit

// SKÚŠKA: WhatsApp Web priamo v appke (neoficiálne – keď WhatsApp zmení web, prestane to čítať).
// ZMAZANIE: tento súbor + riadky so slovom `WAWeb` v Concept.swift. Nič iné na ňom nezávisí.
// Číta sa iba otvorený chat (ku konceptu priradená skupina), iba to, čo sa zobrazilo; do WhatsAppu sa nič nepíše.
// Čo už koncept má, si pamätá iba tento iPhone.

/// Priradenie skupiny ku konceptu (uložené v iPhone).
enum WAWeb {
    static func group(_ doc: String) -> String { UserDefaults.standard.string(forKey: "waweb.group." + doc) ?? "" }
    static func bind(_ doc: String, _ name: String) { if !doc.isEmpty { UserDefaults.standard.set(name.trimmingCharacters(in: .whitespacesAndNewlines), forKey: "waweb.group." + doc) } }
    static func seen(_ doc: String) -> Set<String> { Set(UserDefaults.standard.stringArray(forKey: "waweb.seen." + doc) ?? []) }
    static func last(_ doc: String) -> Date? { UserDefaults.standard.object(forKey: "waweb.last." + doc) as? Date }
    static func remember(_ doc: String, _ ids: [String]) {
        UserDefaults.standard.set(Array(((UserDefaults.standard.stringArray(forKey: "waweb.seen." + doc) ?? []) + ids).suffix(3000)), forKey: "waweb.seen." + doc)
        UserDefaults.standard.set(Date(), forKey: "waweb.last." + doc)
    }
}

/// Riadky v koncepte: skupina, načítanie nových správ, automatika po otvorení.
struct WAWebRows: View {
    let doc: String
    let done: (WAChat) -> Void
    @AppStorage("waweb.auto") private var auto = true
    @State private var group = ""
    @State private var open = false
    @State private var result: WAChat?
    var body: some View {
        Group {
            TextField("Názov WhatsApp skupiny (skúška)", text: $group).autocorrectionDisabled().onChange(of: group) { WAWeb.bind(doc, $0) }
            Button { result = nil; open = true } label: { Label(group.isEmpty ? "Otvoriť WhatsApp Web" : "Načítať nové správy zo skupiny", systemImage: "globe") }
                .fullScreenCover(isPresented: $open, onDismiss: { if let r = result { result = nil; done(r) } }) { WAWebScreen(doc: doc, group: WAWeb.group(doc)) { result = $0; open = false } }
            if !group.isEmpty { Toggle("Načítať po otvorení konceptu", isOn: $auto) }
        }
        .onAppear {
            group = WAWeb.group(doc)
            // až po prvom úspešnom načítaní (vtedy je prihlásenie hotové), najviac raz za 10 minút
            if auto, !open, !group.isEmpty, let l = WAWeb.last(doc), Date().timeIntervalSince(l) > 600 { WAWeb.remember(doc, []); open = true }
        }
    }
}

private struct WAWebScreen: View {
    let doc: String
    let group: String
    let done: (WAChat?) -> Void
    @State private var state = ""
    @State private var stable = 0
    @State private var before = -1
    @State private var finished = false
    @State private var since: Date?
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
                        Button { finish() } label: { Text(web.count == 0 ? (group.isEmpty ? "Otvorte chat" : "Hľadám skupinu „\(group)“… (dá sa ťuknúť ručne)") : state.isEmpty ? "Prevziať správy (\(web.count))" : state).bold().lineLimit(1).minimumScaleFactor(0.7) }.disabled(web.count == 0)
                    }
                }
                .onReceive(tick) { _ in step() }
                .alert("Prihlásenie", isPresented: $help) { Button("OK", role: .cancel) {} } message: {
                    Text("Na stránke zvoľte prihlásenie telefónnym číslom a zadajte svoje číslo. Ukáže sa kód. Vo WhatsAppe: Nastavenia › Prepojené zariadenia › Prepojiť zariadenie › Prepojiť číslom a kód zadajte. Potom sa vráťte sem.\n\nV chate posuňte správy, ktoré chcete – appka si pamätá všetko, čo sa zobrazilo. Stránku zväčšíte dvoma prstami.")
                }
                .onAppear { if !UserDefaults.standard.bool(forKey: "waweb.help") { UserDefaults.standard.set(true, forKey: "waweb.help"); help = true } }
        }
    }
}

private extension WAWebScreen {
    /// Sám otvorí skupinu a posúva sa hore, kým nenarazí na to, čo koncept už má (prvý raz 14 dní dozadu).
    func step() {
        if group.isEmpty { web.refresh(); return }
        if finished || help { return }
        if since == nil { since = WAWeb.last(doc).flatMap { _ in WAWeb.seen(doc).isEmpty ? nil : Date.distantPast } ?? Date().addingTimeInterval(-14 * 86400) }
        web.open(group) { opened in
            guard opened else { web.count = 0; stable = 0; return }
            web.refresh()
            guard web.count > 0 else { return }
            if web.count == before { stable += 1 } else { stable = 0; before = web.count }
            state = "Čítam skupinu… \(web.count)"
            web.list { list in
                if finished || stable < 1 { return }
                let seen = WAWeb.seen(doc)
                let old = list.first.flatMap { WAWebModel.parse($0["pre"] ?? "").date }.map { $0 < (since ?? Date()) } ?? false
                if list.contains(where: { seen.contains($0["id"] ?? "") }) || old || stable >= 6 || web.count > 1500 { finish() }
                else { web.scrollUp() }
            }
        }
    }

    func finish() {
        if finished { return }
        finished = true
        web.list { list in
            let seen = WAWeb.seen(doc), from = since ?? .distantPast
            var chat = WAChat(messages: [])
            let ids = list.compactMap { $0["id"] }.filter { !seen.contains($0) }      // aj preskočené, nech sa nabudúce nepridajú
            for m in list {
                let id = m["id"] ?? "", p = WAWebModel.parse(m["pre"] ?? "")
                if seen.contains(id) || (!group.isEmpty && (p.date ?? .distantFuture) < from) { continue }
                var x = WAMsg(id: chat.messages.count, who: p.who, date: p.date, text: m["text"] ?? "")
                if let img = m["img"], let c = img.firstIndex(of: ","), let d = Data(base64Encoded: String(img[img.index(after: c)...])) {
                    let name = "web_\(x.id).jpg"; chat.files[name] = d; x.media = [name]
                }
                chat.messages.append(x)
            }
            WAWeb.remember(doc, ids)
            done(chat.messages.isEmpty ? nil : chat)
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

    func open(_ name: String, _ done: @escaping (Bool) -> Void) {
        let arg = (try? String(decoding: JSONSerialization.data(withJSONObject: [name]), as: UTF8.self)) ?? "[\"\"]"
        view.evaluateJavaScript("window.rdwa ? rdwa.open(\(arg)[0]) : false") { r, _ in done(r as? Bool ?? false) }
    }
    func scrollUp() { view.evaluateJavaScript("window.rdwa && rdwa.up()", completionHandler: nil) }
    func list(_ done: @escaping ([[String: String]]) -> Void) {
        view.evaluateJavaScript("window.rdwa ? rdwa.take() : '[]'") { r, _ in
            done((try? JSONSerialization.jsonObject(with: Data((r as? String ?? "[]").utf8))) as? [[String: String]] ?? [])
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
          else { order.splice(++at, 0, id); by[id] = { id: id, pre: pre, text: text, img: img }; }
        }
        return order.length;
      }
      // otvorí chat podľa názvu (ak je v zozname vľavo); true = je otvorený
      function open(name) {
        var want = name.trim().toLowerCase();
        var head = document.querySelector('#main header span[dir="auto"]');
        if (head && head.textContent.trim().toLowerCase() === want) return true;
        var t = document.querySelectorAll('#pane-side span[title]');
        for (var i = 0; i < t.length; i++) if (t[i].getAttribute('title').trim().toLowerCase() === want) {
          ['mousedown', 'mouseup', 'click'].forEach(function (e) { t[i].dispatchEvent(new MouseEvent(e, { bubbles: true })); });
          break;
        }
        return false;
      }
      function up() {
        var n = document.querySelector('#main [data-pre-plain-text]');
        while (n && !(n.scrollHeight > n.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(n).overflowY))) n = n.parentElement;
        if (n) n.scrollTop = 0;
      }
      window.rdwa = { scan: scan, open: open, up: up, take: function () { scan(); return JSON.stringify(order.map(function (id) { return by[id]; })); } };
    })();
    """#
}
