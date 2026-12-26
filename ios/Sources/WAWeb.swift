import SwiftUI
import UIKit
import WebKit

// SKÚŠKA: WhatsApp Web priamo v appke (neoficiálne – keď WhatsApp zmení web, prestane to čítať).
// ZMAZANIE: tento súbor + riadky so slovom `WAWeb` v Concept.swift. Nič iné na ňom nezávisí.
// Číta sa iba otvorený chat (ku konceptu priradená skupina), iba to, čo sa zobrazilo; do WhatsAppu sa nič nepíše.
// Čo už koncept má, si pamätá iba tento iPhone.

/// Priradenie skupiny ku konceptu (uložené v iPhone).
enum WAWeb {
    /// Konverzácie priradené ku konceptu (môže ich byť viac).
    static func groups(_ doc: String) -> [String] {
        let d = UserDefaults.standard
        if let a = d.stringArray(forKey: "waweb.groups." + doc) { return a }
        let one = d.string(forKey: "waweb.group." + doc) ?? ""
        if one.isEmpty { return [] }
        d.set([one], forKey: "waweb.groups." + doc)          // staršia verzia: jedna skupina – zapamätané čítanie ostáva
        for k in ["waweb.seen.", "waweb.last.", "waweb.miss."] { if let v = d.object(forKey: k + doc) { d.set(v, forKey: k + slot(doc, one)); d.removeObject(forKey: k + doc) } }
        return [one]
    }
    static func bind(_ doc: String, _ names: [String]) {
        if doc.isEmpty || names == groups(doc) { return }
        UserDefaults.standard.set(names, forKey: "waweb.groups." + doc)
    }
    /// Čo je už prečítané, si appka pamätá pre každú konverzáciu zvlášť.
    static func slot(_ doc: String, _ group: String) -> String { doc + "|" + group }
    /// Názvy konverzácií z posledného načítania (iba v tomto iPhone), najnovšie hore ako vo WhatsAppe.
    static var chats: [String] {
        get { UserDefaults.standard.stringArray(forKey: "waweb.chats") ?? [] }
        set { UserDefaults.standard.set(newValue, forKey: "waweb.chats") }
    }
    static let login = "Na stránke zvoľte prihlásenie telefónnym číslom a zadajte svoje číslo. Ukáže sa kód. Vo WhatsAppe: Nastavenia › Prepojené zariadenia › Prepojiť zariadenie › Prepojiť číslom a kód zadajte. Potom sa vráťte sem.\n\nStránku zväčšíte dvoma prstami."
    static func seen(_ doc: String, _ g: String) -> Set<String> { Set(UserDefaults.standard.stringArray(forKey: "waweb.seen." + slot(doc, g)) ?? []) }
    static func last(_ doc: String, _ g: String) -> Date? { UserDefaults.standard.object(forKey: "waweb.last." + slot(doc, g)) as? Date }
    static func missed(_ doc: String, _ g: String) -> Set<String> { Set(UserDefaults.standard.stringArray(forKey: "waweb.miss." + slot(doc, g)) ?? []) }
    /// Volá sa, až keď sú správy naozaj uložené v koncepte.
    static func saved(_ doc: String, _ c: WAChat) {
        remember(doc, c.group, c.seen)
        UserDefaults.standard.set(c.missed, forKey: "waweb.miss." + slot(doc, c.group))
    }
    static func remember(_ doc: String, _ g: String, _ ids: [String]) {
        let k = "waweb.seen." + slot(doc, g)
        UserDefaults.standard.set(Array(((UserDefaults.standard.stringArray(forKey: k) ?? []) + ids).suffix(3000)), forKey: k)
        UserDefaults.standard.set(Date(), forKey: "waweb.last." + slot(doc, g))
    }
}

/// Výber konverzácií (aj viacerých): zoznam s hľadaním, názvy načítané z WhatsAppu.
struct WAChatPicker: View {
    @Binding var names: [String]
    var closed: () -> Void = {}          // zoznam sa zavrel – výber je hotový
    @State private var list: [String] = WAWeb.chats
    @State private var loading = false
    @State private var loaded = false
    @State private var reload = false
    @State private var all = false
    var body: some View {
        ZStack {          // stály obal – okná nesmú zmiznúť, keď sa po načítaní zmení obsah riadka
            Button { if list.isEmpty && names.isEmpty { loading = true } else { all = true } } label: { row }
        }
        .fullScreenCover(isPresented: $loading, onDismiss: { if loaded { loaded = false; list = WAWeb.chats; all = true } }) {
            WAChatsScreen { found in
                if !found.isEmpty { WAWeb.chats = found; loaded = true }
                loading = false
            }
        }
        .sheet(isPresented: $all, onDismiss: { if reload { reload = false; loading = true } else { closed() } }) { WAChatList(all: list, names: $names) { reload = true; all = false } }
        .onAppear { list = WAWeb.chats }
    }
    private var row: some View {
        HStack {
            Text("Konverzácie").foregroundColor(.primary)
            Spacer()
            Text(names.isEmpty ? (list.isEmpty ? "Načítať z WhatsAppu" : "Vybrať") : names.count == 1 ? names[0] : "Vybraté: \(names.count)").lineLimit(1)
            Image(systemName: "chevron.up.chevron.down").font(.footnote)
        }
        .contentShape(Rectangle())
    }
}

/// Celý zoznam konverzácií s hľadaním (bez ohľadu na diakritiku); dá sa označiť viac.
private struct WAChatList: View {
    let all: [String]
    @Binding var names: [String]
    let refresh: () -> Void
    @State private var find = ""
    @Environment(\.dismiss) private var dismiss
    private var shown: [String] {
        let l = names.filter { !all.contains($0) } + all
        return find.isEmpty ? l : l.filter { $0.localizedStandardContains(find) }
    }
    var body: some View {
        NavigationStack {
            List {
                Section {
                    Button { refresh() } label: { Label("Obnoviť zoznam z WhatsAppu", systemImage: "arrow.clockwise") }
                    if !names.isEmpty { Button(role: .destructive) { names = [] } label: { Label("Zrušiť výber", systemImage: "xmark") } }
                }
                Section {
                    ForEach(shown, id: \.self) { n in
                        Button { if let i = names.firstIndex(of: n) { names.remove(at: i) } else { names.append(n) } } label: {
                            HStack(spacing: 10) {
                                Image(systemName: names.contains(n) ? "checkmark.circle.fill" : "circle").foregroundColor(names.contains(n) ? .rdAcc : .secondary)
                                Text(n).foregroundColor(.primary)
                                Spacer()
                            }
                            .contentShape(Rectangle())
                        }
                    }
                    if shown.isEmpty { Text("Nič sa nenašlo.").foregroundColor(.secondary) }
                }
            }
            .searchable(text: $find, placement: .navigationBarDrawer(displayMode: .always), prompt: "Hľadať konverzáciu")
            .navigationTitle("Vyberte konverzácie")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Hotovo") { dismiss() } } }
        }
    }
}

/// WhatsApp Web, ktorý sám prejde zoznam konverzácií a vráti ich názvy (správy nečíta).
private struct WAChatsScreen: View {
    let done: ([String]) -> Void
    @StateObject private var web = WAWebModel()
    @State private var names: [String] = []
    @State private var finished = false
    @State private var help = false
    private let tick = Timer.publish(every: 0.6, on: .main, in: .common).autoconnect()
    var body: some View {
        NavigationStack {
            WAWebHost(web: web.view).ignoresSafeArea(edges: .bottom)
                .navigationTitle("Konverzácie z WhatsAppu")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) { Button("Zavrieť") { finish([]) } }
                    ToolbarItem(placement: .primaryAction) { Button { help = true } label: { Image(systemName: "questionmark.circle") } }
                    ToolbarItem(placement: .bottomBar) {
                        Button { finish(names) } label: { Text(names.isEmpty ? "Čakám na prihlásenie…" : "Načítavam… \(names.count) (ťuknutím ukončiť)").bold().lineLimit(1).minimumScaleFactor(0.7) }.disabled(names.isEmpty)
                    }
                }
                .onReceive(tick) { _ in
                    if finished || help { return }
                    web.chats { found, end in
                        if finished { return }
                        names = found
                        if end { finish(found) }
                    }
                }
                .alert("Prihlásenie", isPresented: $help) { Button("OK", role: .cancel) {} } message: { Text(WAWeb.login) }
                .onAppear { if !UserDefaults.standard.bool(forKey: "waweb.help") { UserDefaults.standard.set(true, forKey: "waweb.help"); help = true } }
        }
    }
    private func finish(_ list: [String]) {
        if finished { return }
        finished = true
        done(list)
    }
}

/// Riadky v koncepte: skupina, načítanie nových správ, automatika po otvorení.
struct WAWebRows<Extra: View>: View {
    let doc: String
    var empty = false          // pole WhatsApp v koncepte je prázdne → prevezme sa celé obdobie znova
    var busy = false           // správy z predošlého čítania sa ešte vkladajú
    let done: ([WAChat]) -> Void
    @ViewBuilder var extra: () -> Extra          // ďalšie voľby do ponuky
    @AppStorage("waweb.auto") private var auto = true
    @State private var groups: [String] = []
    @State private var picked: [String] = []          // výber, pre ktorý sa už čítalo
    @State private var open = false
    @State private var result: [WAChat]?
    @State private var again = false
    var body: some View {
        Group {
            // po výbere konverzácií sa správy natiahnu samy
            WAChatPicker(names: $groups, closed: {
                if !busy && !groups.isEmpty && groups != picked { picked = groups; again = empty; result = nil; DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { open = true } }
            }).onChange(of: groups) { WAWeb.bind(doc, $0) }
            HStack {
                Button { again = empty; result = nil; open = true } label: { Label(busy ? "Vkladám správy…" : groups.isEmpty ? "Otvoriť WhatsApp Web" : "Načítať nové správy", systemImage: "arrow.clockwise") }
                    .disabled(busy)
                    .fullScreenCover(isPresented: $open, onDismiss: { if let r = result { result = nil; done(r) } }) { WAWebScreen(doc: doc, groups: WAWeb.groups(doc), again: again) { result = $0; open = false } }
                Spacer(minLength: 8)
                Menu {
                    if groups.contains(where: { WAWeb.last(doc, $0) != nil }) {
                        Button { again = true; result = nil; open = true } label: { Label("Načítať znova 30 dní", systemImage: "clock.arrow.circlepath") }
                    }
                    extra()
                    if !groups.isEmpty { Toggle("Načítať po otvorení konceptu", isOn: $auto) }
                } label: { Image(systemName: "ellipsis.circle").font(.title3).frame(minWidth: 36, minHeight: 30) }
                .disabled(busy)
                .accessibilityLabel("Ďalšie možnosti")
            }
            .buttonStyle(.borderless)
        }
        .onAppear {
            groups = WAWeb.groups(doc); picked = groups
            // až po prvom úspešnom načítaní (vtedy je prihlásenie hotové), najviac raz za 10 minút
            let read = groups.compactMap { WAWeb.last(doc, $0) }
            if auto, !open, !busy, let l = read.max(), Date().timeIntervalSince(l) > 600 {
                for g in groups { WAWeb.remember(doc, g, []) }
                again = empty; open = true
            }
        }
    }
}

private struct WAWebScreen: View {
    let doc: String
    let groups: [String]                 // prázdne = konverzáciu otvorí používateľ sám
    let again: Bool                      // znova celé obdobie, aj to, čo už koncept má
    let done: ([WAChat]) -> Void
    @State private var index = 0
    @State private var chats: [WAChat] = []
    @State private var ready = false             // vybraná konverzácia je otvorená
    @State private var lost = 0
    private var group: String { index < groups.count ? groups[index] : "" }
    @State private var state = ""
    @State private var stuck = 0                 // koľkokrát sa už nedalo posunúť vyššie
    @State private var waited = 0                // ako dlho čakáme na fotky
    @State private var bottomed = false
    @State private var finished = false
    @State private var since: Date?
    @State private var ticks = 0
    @State private var manual = false            // používateľ posúva chat sám
    @StateObject private var web = WAWebModel()
    @State private var help = false
    private let tick = Timer.publish(every: 1, on: .main, in: .common).autoconnect()

    var body: some View {
        NavigationStack {
            WAWebHost(web: web.view).ignoresSafeArea(edges: .bottom)
                .navigationTitle("WhatsApp Web")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) { Button("Zavrieť") { web.diag("zavreté používateľom:"); done(chats) } }
                    ToolbarItem(placement: .primaryAction) {
                        Menu {
                            Button { help = true } label: { Label("Ako sa prihlásiť", systemImage: "questionmark.circle") }
                            Button { web.view.reload() } label: { Label("Obnoviť stránku", systemImage: "arrow.clockwise") }
                            Button(role: .destructive) { web.forget() } label: { Label("Odhlásiť a vymazať údaje", systemImage: "rectangle.portrait.and.arrow.right") }
                        } label: { Image(systemName: "ellipsis.circle") }
                    }
                    ToolbarItem(placement: .bottomBar) {
                        Button { if !group.isEmpty && !ready { next() } else { finish("ťuknutím") } } label: {
                            Text((groups.count > 1 ? "\(index + 1)/\(groups.count) · " : "") + (group.isEmpty ? (web.count == 0 ? "Otvorte chat" : "Prevziať správy (\(web.count))") : !ready ? "Hľadám „\(group)“… (preskočiť)" : state.isEmpty ? "Prevziať správy (\(web.count))" : state)).bold().lineLimit(1).minimumScaleFactor(0.7)
                        }.disabled(group.isEmpty && web.count == 0)
                    }
                }
                .onReceive(tick) { _ in step() }
                .alert("Prihlásenie", isPresented: $help) { Button("OK", role: .cancel) {} } message: {
                    Text(WAWeb.login)
                }
                .onAppear { if !UserDefaults.standard.bool(forKey: "waweb.help") { UserDefaults.standard.set(true, forKey: "waweb.help"); help = true } }
        }
    }
}

private extension WAWebScreen {
    /// Sám otvorí skupinu a posúva sa hore, kým nenarazí na to, čo koncept už má (prvý raz 30 dní od poslednej správy).
    func step() {
        ticks += 1
        if ticks == 3 || ticks % 10 == 0 && !finished { web.diag("krok \(ticks) konverzácia \(index + 1)/\(max(groups.count, 1)) otvorená=\(ready) správ=\(web.count):") }
        if group.isEmpty { web.refresh(); return }
        if finished || help { return }
        if manual {
            state = "Posúvate sami – na konci ťuknite na Prevziať správy"
            web.pending { _ in web.refresh() }
            return
        }
        if ready { web.touched { yes in if yes && !manual && !finished { manual = true; since = .distantPast; Diag.log("ručné posúvanie, správ=\(web.count)") } } }
        if since == nil {
            let first = Date().addingTimeInterval(-30 * 86400)
            since = again || WAWeb.last(doc, group) == nil || WAWeb.seen(doc, group).isEmpty || !WAWeb.missed(doc, group).isEmpty ? first : Date.distantPast
            Diag.log("čítanie: konverzácie=\(groups.count) odznova=\(again) zapamätané=\(WAWeb.seen(doc, group).count) chýbajúce fotky=\(WAWeb.missed(doc, group).count) obdobie=\(since == first ? "30 dní" : "po poslednú známu")")
        }
        web.open(group) { opened in
            if finished { return }
            // krátky výpadok už otvoreného chatu nesmie začať čítanie odznova (skočilo by sa na koniec chatu)
            guard opened else { if ready { lost += 1; if lost < 20 { return } }; web.count = 0; bottomed = false; ready = false; lost = 0; return }
            lost = 0
            ready = true
            web.refresh()
            guard web.count > 0 else { return }
            // chat sa môže otvoriť pri neprečítaných – najprv úplne dole, potom po kúskoch hore
            if !bottomed { bottomed = true; web.scrollDown(); return }
            web.pending { loading in
                if finished { return }
                if loading > 0 && waited < 15 { waited += 1; state = "Čakám na fotky… (\(loading))"; return }
                waited = 0
                state = "Čítam správy… \(web.count)"
                web.list { list in
                    if finished { return }
                    let seen = again ? [] : WAWeb.seen(doc, group)
                    let old = list.first.flatMap { WAWebModel.parse($0["pre"] ?? "").date }.map { $0 < start(list) } ?? false
                    let waiting = WAWeb.missed(doc, group).subtracting(list.compactMap { $0["id"] })          // chýbajúce fotky sú ešte vyššie
                    let known = list.contains(where: { seen.contains($0["id"] ?? "") }) && waiting.isEmpty
                    if known || old || stuck >= 25 || web.count > 3000 { if !manual { finish(known ? "známa správa" : old ? "celé obdobie" : stuck >= 25 ? "vyššie sa nedá" : "limit správ") } }
                    else if !manual { web.scrollUp { moved in if moved { stuck = 0 } else { stuck += 1 } } }
                }
            }
        }
    }

    /// Od kedy sa berú správy: 30 dní od poslednej správy v konverzácii (nie od dneška).
    func start(_ list: [[String: String]]) -> Date {
        let length: TimeInterval = 30 * 86400, from = since ?? Date().addingTimeInterval(-length)
        guard from != .distantPast, let newest = list.compactMap({ WAWebModel.parse($0["pre"] ?? "").date }).max() else { return from }
        return newest.addingTimeInterval(-length)
    }

    func finish(_ why: String) {
        if finished { return }
        finished = true
        web.diag("koniec čítania (\(why)), posunutia bez pohybu=\(stuck):")
        web.list { list in Task { await collect(list) } }
    }

    /// Správy bez fotiek sú už prečítané; fotky sa preberajú po jednej správe (naraz by to boli stovky MB).
    func collect(_ list: [[String: String]]) async {
        let seen = again || manual ? [] : WAWeb.seen(doc, group), from = start(list)          // pri ručnom berie všetko, čo ste prešli (dvojité odfiltruje koncept)
        var chat = WAChat(messages: [])
        chat.group = group
        var last = list.lazy.compactMap { WAWebModel.parse($0["pre"] ?? "").date }.first
        let total = list.filter { !seen.contains($0["id"] ?? "") && $0["n"] != "0" }.count
        var got = 0
        for m in list {
            let id = m["id"] ?? "", p = WAWebModel.parse(m["pre"] ?? "")
            last = p.date ?? last                     // fotka bez textu nemá čas – berie ho od správy pred ňou
            if seen.contains(id) { continue }
            if !group.isEmpty && (last ?? .distantFuture) < from { chat.seen.append(id); continue }      // aj preskočené, nech sa nabudúce nepridajú
            let quote = m["quote"] ?? ""
            var x = WAMsg(id: chat.messages.count, who: p.who, date: last, text: (quote.isEmpty ? "" : "↪ " + quote + "\n") + (m["text"] ?? ""), key: id)
            if (Int(m["n"] ?? "") ?? 0) > 0 {
                got += 1; state = "Preberám fotky (\(got) z \(total))…"
                for (n, img) in (await web.image(id)).split(separator: "|").enumerated() {
                    guard let c = img.firstIndex(of: ","), let d = Data(base64Encoded: String(img[img.index(after: c)...])) else { continue }
                    let name = "web_\(x.id)_\(n).jpg"; chat.files[name] = d; x.media.append(name)
                }
            }
            chat.hidden += Int(m["more"] ?? "") ?? 0
            if x.media.isEmpty && (m["miss"] == "1" || (Int(m["n"] ?? "") ?? 0) > 0) { chat.missing += 1; chat.missed.append(id) }
            else { chat.seen.append(id) }
            if !x.text.isEmpty || !x.media.isEmpty { chat.messages.append(x) }
        }
        let dated = list.filter { WAWebModel.parse($0["pre"] ?? "").date != nil }.count
        Diag.log("zo stránky \(list.count) správ (s dátumom \(dated)), už známych \(list.filter { seen.contains($0["id"] ?? "") }.count), na prevzatie \(chat.messages.count), fotky \(chat.files.count), chýbajú \(chat.missing)")
        // iba dátumy a čas (bez mien a textov) – podľa nich vidno, či sa správne čítajú
        let dates = list.compactMap { WAWebModel.parse($0["pre"] ?? "").date }, df = DateFormatter()
        df.locale = Locale(identifier: "en_US_POSIX"); df.dateFormat = "d.M.yyyy HH:mm"
        let sample = list.last(where: { !($0["pre"] ?? "").isEmpty }).map { String(($0["pre"] ?? "").prefix { $0 != "]" }.prefix(30)) } ?? "-"
        Diag.log("dátumy \(dates.min().map(df.string) ?? "-") až \(dates.max().map(df.string) ?? "-"), berie sa od \(from == .distantPast ? "začiatku" : df.string(from: from)), zápis „\(sample)“")
        if chat.messages.isEmpty && chat.missing == 0 { WAWeb.saved(doc, chat) } else { chats.append(chat) }
        next()
    }

    /// Ďalšia vybraná konverzácia; po poslednej sa všetko odovzdá konceptu.
    func next() {
        Diag.log("konverzácia \(index + 1) hotová alebo preskočená (otvorená=\(ready))")
        if index + 1 >= groups.count { finished = true; done(chats); return }
        stuck = 0; waited = 0; lost = 0; bottomed = false; since = nil; ready = false; state = ""; web.count = 0
        manual = false; web.forgetTouch()
        index += 1; finished = false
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

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { Diag.log("stránka načítaná: \(webView.url?.host ?? "miestna")") }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { Diag.log("chyba stránky: \((error as NSError).domain) \((error as NSError).code)") }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { Diag.log("stránka sa nenačítala: \((error as NSError).domain) \((error as NSError).code)") }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { Diag.log("stránka spadla (nedostatok pamäte?)") }
    func diag(_ note: String) {
        view.evaluateJavaScript("window.rdwa && rdwa.diag ? rdwa.diag() : 'zber nie je v stránke'") { r, e in Diag.log(note + " " + (r as? String ?? e.map { "chyba JS \(($0 as NSError).code)" } ?? "?")) }
    }

    override init() {
        let c = WKWebViewConfiguration()
        c.defaultWebpagePreferences.preferredContentMode = .desktop
        c.userContentController.addUserScript(WKUserScript(source: WAWebModel.script, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        view = WKWebView(frame: .zero, configuration: c)
        view.customUserAgent = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15"
        super.init()
        view.navigationDelegate = self
        #if targetEnvironment(simulator)          // skúška v simulátore: napodobená stránka namiesto WhatsApp Web
        if let s = UserDefaults.standard.string(forKey: "shotWA"), let u = URL(string: s), let html = try? String(contentsOf: u, encoding: .utf8) { view.loadHTMLString(html, baseURL: nil); return }
        #endif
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
    func chats(_ done: @escaping ([String], Bool) -> Void) {
        view.evaluateJavaScript("window.rdwa ? rdwa.chats() : ''") { r, _ in
            let o = (try? JSONSerialization.jsonObject(with: Data((r as? String ?? "").utf8))) as? [String: Any]
            done(o?["names"] as? [String] ?? [], o?["end"] as? Bool ?? false)
        }
    }
    func scrollUp(_ done: @escaping (Bool) -> Void) { view.evaluateJavaScript("window.rdwa ? rdwa.up() : false") { r, _ in done(r as? Bool ?? false) } }
    func touched(_ done: @escaping (Bool) -> Void) { view.evaluateJavaScript("window.rdwa ? rdwa.touched() : false") { r, _ in done(r as? Bool ?? false) } }
    func forgetTouch() { view.evaluateJavaScript("window.rdwa && rdwa.forget()", completionHandler: nil) }
    func scrollDown() { view.evaluateJavaScript("window.rdwa && rdwa.down()", completionHandler: nil) }
    func pending(_ done: @escaping (Int) -> Void) { view.evaluateJavaScript("window.rdwa ? rdwa.pending() : 0") { r, _ in done(r as? Int ?? 0) } }
    func list(_ done: @escaping ([[String: String]]) -> Void) {
        view.evaluateJavaScript("window.rdwa ? rdwa.take(true) : '[]'") { r, _ in
            let raw = (try? JSONSerialization.jsonObject(with: Data((r as? String ?? "[]").utf8))) as? [[String: Any]] ?? []
            done(raw.map { $0.compactMapValues { $0 as? String } })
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
        let slashUS = head.contains("/") && day <= 12 && head.range(of: #"[apAP]\.?\s?[mM]"#, options: .regularExpression) != nil          // americký zápis mesiac/deň
        if month > 12 || slashUS { swap(&day, &month) }
        var hour = t.first ?? 0
        let low = head.lowercased()
        if low.contains("pm") || low.contains("p.m") || low.contains("odp") { if hour < 12 { hour += 12 } }
        else if (low.contains("am") || low.contains("a.m")) && hour == 12 { hour = 0 }
        return (who, Calendar.current.date(from: DateComponents(year: d[2], month: month, day: day, hour: hour, minute: t.count > 1 ? t[1] : 0)))
    }

    func image(_ id: String) async -> String {
        let arg = (try? String(decoding: JSONSerialization.data(withJSONObject: [id]), as: UTF8.self)) ?? "[\"\"]"
        return await withCheckedContinuation { c in
            view.evaluateJavaScript("window.rdwa ? rdwa.image(\(arg)[0]) : ''") { r, _ in c.resume(returning: r as? String ?? "") }
        }
    }

    func forget() {
        WAWeb.chats = []
        let store = view.configuration.websiteDataStore
        store.fetchDataRecords(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes()) { all in
            store.removeData(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes(), for: all.filter { $0.displayName.contains("whatsapp") }) { [weak self] in
                self?.count = 0; self?.view.reload()
            }
        }
    }

    /// Zber správ = `web/wacollect.js` (rovnaký ako na Macu); pred ním sa stránka prispôsobí telefónu.
    static let script: String = {
        let head = "var m = document.querySelector('meta[name=viewport]') || document.head.appendChild(document.createElement('meta')); m.name = 'viewport'; m.content = 'width=900';\n"
        let body = Bundle.main.url(forResource: "wacollect", withExtension: "js").flatMap { try? String(contentsOf: $0, encoding: .utf8) } ?? ""
        return head + body
    }()
}
