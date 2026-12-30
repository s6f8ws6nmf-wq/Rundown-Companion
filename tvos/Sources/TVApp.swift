import SwiftUI

// Rundown pre Apple TV: iba zobrazovanie (scenáre, prezentácie, dispozície, kalendár). Nič sa nemení ani nezapisuje.
@main
struct RundownTVApp: App {
    @StateObject private var store = Store()
    var body: some Scene {
        WindowGroup {
            Group {
                if let dav = store.dav { TVRoot(dav: dav).id(dav.user + dav.server) }
                else { TVLogin() }
            }
            .preferredColorScheme(.dark)          // biele písmo na fialovom pozadí
            .environmentObject(store)
        }
    }
}

struct TVLogin: View {
    @EnvironmentObject var store: Store
    @State private var server = ""
    @State private var user = ""
    @State private var pass = ""
    @State private var busy = false
    @State private var err = ""

    @StateObject private var pair = PairServer()
    @State private var manual = false

    var body: some View {
        Group {
            if manual { manualForm } else { qrForm }
        }
        .onAppear {
            pair.onPair = { s, u, k in server = s; user = u; pass = k; Task { await login() } }
            pair.start()
        }
        .onDisappear { pair.stop() }
        #if targetEnvironment(simulator)          // iba pre snímky obrazovky v simulátore
        .task {
            let d = UserDefaults.standard
            if let s = d.string(forKey: "shotServer") { server = s; user = "test"; pass = "pw"; await login() }
        }
        #endif
    }

    private var qrForm: some View {
        HStack(spacing: 90) {
            Group {
                if let q = pair.qr {
                    Image(uiImage: q).interpolation(.none).resizable().scaledToFit().padding(28).background(Color.white).clipShape(RoundedRectangle(cornerRadius: 24))
                } else if pair.note.isEmpty { ProgressView() } else { Text(pair.note).foregroundStyle(.secondary) }
            }
            .frame(width: 520, height: 520)
            VStack(alignment: .leading, spacing: 26) {
                Text("Rundown Companion").font(.largeTitle.bold())
                Text("1. V iPhone musíte byť prihlásený v appke Rundown Companion.").font(.title3)
                Text("2. Naskenujte kód fotoaparátom iPhonu a otvorte ho v appke Rundown Companion.").font(.title3)
                Text("3. Potvrďte „Prihlásiť Apple TV“.").font(.title3)
                Text("iPhone aj Apple TV musia byť v tej istej sieti.").font(.callout).foregroundStyle(.secondary)
                if busy { ProgressView("Overujem…") }
                if !err.isEmpty { Text(err).foregroundStyle(.red) }
                Button("Prihlásiť ručne") { manual = true }
            }
            .frame(maxWidth: 900, alignment: .leading)
        }
        .padding(60)
        .tvGlass(44)
        .tvBackdrop()
    }

    private var manualForm: some View {
        VStack(spacing: 28) {
            Text("Prihlásenie do cloudu").font(.largeTitle.bold())
            Text("Text môžete písať aj z iPhonu – telefón ponúkne klávesnicu sám.").foregroundStyle(.secondary).multilineTextAlignment(.center)
            TextField("Server, napr. cloud.priklad.sk", text: $server).textContentType(.URL).autocorrectionDisabled().textInputAutocapitalization(.never)
            TextField("Používateľ", text: $user).textContentType(.username).autocorrectionDisabled().textInputAutocapitalization(.never)
            SecureField("Heslo aplikácie", text: $pass).textContentType(.password)
            HStack(spacing: 40) {
                Button(busy ? "Overujem…" : "Prihlásiť") { Task { await login() } }.disabled(busy || server.isEmpty || user.isEmpty || pass.isEmpty)
                Button("Späť na QR kód") { err = ""; manual = false }
            }
            if !err.isEmpty { Text(err).foregroundStyle(.red) }
        }
        .frame(maxWidth: 900)
        .padding(60)
        .tvGlass(44)
        .tvBackdrop()
    }

    private func login() async {
        busy = true; err = ""
        do {
            let dav = Dav(server: server, user: user, password: pass)
            _ = try await dav.list(dav.root)
            store.login(server: server, user: user, key: pass)
        } catch { err = error.localizedDescription }
        busy = false
    }
}

struct TVRoot: View {
    let dav: Dav
    @StateObject private var lib: LibStore
    @Environment(\.scenePhase) private var phase
    @State private var tab = 3         // appka začína na Domov (výber knižníc)
    init(dav: Dav) { self.dav = dav; _lib = StateObject(wrappedValue: LibStore(dav: dav)) }

    var body: some View {
        TabView(selection: $tab) {
            TVHome { tab = 0 }.tvBackdrop().tabItem { Label("Domov", systemImage: "house") }.tag(3)
            TVLibrary().tvBackdrop().tabItem { Label("Knižnica", systemImage: "books.vertical") }.tag(0)
            TVPlan().tvBackdrop().tabItem { Label("Kalendár", systemImage: "calendar") }.tag(1)
            TVSettings().tvBackdrop().tabItem { Label("Nastavenia", systemImage: "slider.horizontal.3") }.tag(2)
        }
        .environmentObject(lib)
        .modifier(TVNotices(lib: lib))
        .task {                                          // kým je appka otvorená, sama sleduje zmeny v cloude
            while !Task.isCancelled {
                try? await Task.sleep(nanoseconds: 120_000_000_000)
                if phase == .active { await lib.wake() }
            }
        }
        .task {
            await lib.start()
            #if targetEnvironment(simulator)
            let shot = UserDefaults.standard.string(forKey: "shot")
            if shot == "plan" || shot == "over" || shot == "month" { tab = 1 }
            if ["docs", "scen", "block", "pres", "dispo", "colors"].contains(shot ?? "") { tab = 0 }
            UserDefaults.standard.set(shot == "month" ? 1 : 0, forKey: "tvCalMode")
            if shot?.hasPrefix("settings") == true { tab = 2 }
            #endif
        }
        .onChange(of: phase) { _, p in if p == .active { Task { await lib.wake() } } }
    }
}

/// Prekrytie si appka pamätá zvlášť pre každú knižnicu.
enum TVOver {
    private static func key(_ lib: String) -> String { "tvOver:" + lib }
    static func saved(_ lib: String) -> [OverRef] { UserDefaults.standard.data(forKey: key(lib)).flatMap { try? JSONDecoder().decode([OverRef].self, from: $0) } ?? [] }
    static func save(_ v: [OverRef], _ lib: String) { UserDefaults.standard.set(try? JSONEncoder().encode(v), forKey: key(lib)) }
}

/// Nastavenia vyzerajú ako v Apple TV: vľavo veľká ikona, vpravo zoznam riadkov, výber na podstránke.
struct TVSettingsPage<Content: View>: View {
    let title: String
    var note = ""
    var qr = ""              // namiesto loga QR kód (celý na obrazovke, netreba k nemu posúvať)
    var qrNote = ""
    @ViewBuilder var content: () -> Content

    var body: some View {
        VStack(spacing: 30) {
            Text(title).font(.title2.bold())
            HStack(alignment: .top, spacing: 40) {
                VStack(spacing: 40) {
                    if !qr.isEmpty { TVQR(text: qr, caption: qrNote, size: 420) } else {
                        Image("AppLogo").resizable().scaledToFit()
                            .frame(width: 440, height: 440)
                            .clipShape(RoundedRectangle(cornerRadius: 98, style: .continuous))
                            .shadow(color: .black.opacity(0.35), radius: 30, y: 16)
                    }
                    if !note.isEmpty { Text(note).font(.caption.weight(.semibold)).multilineTextAlignment(.center).frame(width: 620) }
                }
                .frame(maxWidth: .infinity)
                .padding(.top, 40)
                ScrollView {
                    VStack(spacing: 8) { content() }
                        .buttonStyle(TVRowStyle())
                        .padding(.horizontal, 40).padding(.vertical, 20)       // miesto na zväčšený vybraný riadok
                }
                .frame(maxWidth: .infinity)
                .focusSection()
            }
            .padding(.horizontal, 60)
        }
        .tvBackdrop()
    }
}

/// Box riadku ako v nastaveniach Apple TV: priesvitný, vybraný sa rozsvieti nabielo a zväčší.
struct TVRowStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View { Row(label: configuration.label, pressed: configuration.isPressed) }
    private struct Row<L: View>: View {
        let label: L
        let pressed: Bool
        @Environment(\.isFocused) private var focused
        var body: some View {
            label
                .foregroundStyle(focused ? Color.black : Color.white)
                .font(.callout.weight(.semibold))
                .padding(.horizontal, 34).padding(.vertical, 8)
                .frame(maxWidth: .infinity, minHeight: 70)
                .background(focused ? Color.white : Color.white.opacity(0.2), in: Capsule())
                .scaleEffect(pressed ? 0.99 : focused ? 1.04 : 1)
                .shadow(color: .black.opacity(focused ? 0.35 : 0), radius: 18, y: 10)
                .animation(.easeOut(duration: 0.15), value: focused)
        }
    }
}

/// Riadok nastavení: názov vľavo, hodnota a šípka vpravo.
struct TVRowLabel: View {
    let name: String
    var value = ""
    var sub = ""
    var icon = ""
    var body: some View {
        HStack(spacing: 20) {
            VStack(alignment: .leading, spacing: 2) {
                Text(name)
                if !sub.isEmpty { Text(sub).font(.caption2).opacity(0.6) }
            }
            Spacer(minLength: 20)
            if !value.isEmpty { Text(value).opacity(0.6).lineLimit(1) }
            if !icon.isEmpty { Image(systemName: icon).font(.caption).opacity(0.6) }
        }
    }
}

struct TVSettings: View {
    @EnvironmentObject var store: Store
    @EnvironmentObject var lib: LibStore
    @State private var path: [String] = []
    @State private var overCount = 0
    @AppStorage("tvMine") private var showMine = true
    @State private var taps = 0          // diagnostika sa ukáže po 5 stlačeniach na verzii
    @AppStorage("tvLogoStamp") private var logoStamp = 0
    @FocusState private var focus: String?
    private var open: String { lib.lib?.path ?? "" }

    private func update() async {
        if lib.loading { return }
        let before = lib.docs, at = lib.updated
        await lib.reload()
        if lib.updated == at { lib.say("Cloud teraz neodpovedá, zobrazuje sa uložený stav."); return }
        logoStamp += 1
        if lib.docs == before || lib.docs.count < before.count { lib.say("Knižnice sú aktuálne.") }          // zmeny a nové dokumenty ohlási TVNotices
    }

    /// Krátky popis pod logom – podľa riadku, na ktorom stojíte.
    private var help: String {
        switch focus {
        case "over": return "Zobrazí v kalendári aj výroby z kalendárov iných knižníc."
        case "mine": return "Udalosti z kalendára iPhonu. V iPhone appke ich zapnite: Kalendár v iPhone › Zobraziť aj na Apple TV."
        case "reload": return "Znova načíta z cloudu zoznam knižníc, ich obrázky a dokumenty vybranej knižnice. Vpravo je čas poslednej aktualizácie."
        case "account": return "Ukáže, kto je prihlásený, a umožní odhlásenie."
        case "about": return "Verzia aplikácie a kontakt na vývojára."
        default: return "Vyberie knižnicu, z ktorej sa zobrazujú dokumenty a kalendár."
        }
    }

    var body: some View {
        NavigationStack(path: $path) {
            TVSettingsPage(title: "Nastavenia", note: help) {
                NavigationLink(value: "lib") { TVRowLabel(name: "Knižnica", value: lib.lib?.name ?? "", icon: "chevron.right") }
                    .focused($focus, equals: "lib")
                Button { Task { await update() } } label: { TVRowLabel(name: "Aktualizovať knižnice", value: lib.loading ? "Aktualizujem…" : lib.updated.map(TVWhen.text) ?? "", icon: "arrow.clockwise") }
                    .focused($focus, equals: "reload")
                NavigationLink(value: "over") { TVRowLabel(name: "Prekrytie kalendárov", value: overCount == 0 ? "Vypnuté" : "\(overCount)", icon: "chevron.right") }
                    .focused($focus, equals: "over")
                Button { showMine.toggle() } label: { TVRowLabel(name: "Môj kalendár z iPhonu", value: showMine ? "Zapnutý" : "Vypnutý") }
                    .focused($focus, equals: "mine")
                NavigationLink(value: "account") { TVRowLabel(name: "Účet", value: lib.dav.user, icon: "chevron.right") }
                    .focused($focus, equals: "account")
                NavigationLink(value: "about") { TVRowLabel(name: "O aplikácii", value: version, icon: "chevron.right") }
                    .focused($focus, equals: "about")
            }
            .onAppear { overCount = TVOver.saved(open).count }
            .navigationDestination(for: String.self) { page($0) }
        }
        #if targetEnvironment(simulator)
        .task {                                          // snímky: zapnúť prekrytie cudzieho kalendára
            guard UserDefaults.standard.string(forKey: "shot")?.hasPrefix("settings") == true else { return }
            for _ in 0..<60 where lib.libs.count < 2 { try? await Task.sleep(nanoseconds: 1_000_000_000) }
            let all = await TVOverPage.find(lib)
            if TVOver.saved(open).isEmpty, let r = all.first(where: { !$0.path.hasPrefix(open + "/") }) { TVOver.save([r], open) }
            overCount = TVOver.saved(open).count
            if UserDefaults.standard.string(forKey: "shot") == "settings2" { path = ["over"] }
            if UserDefaults.standard.string(forKey: "shot") == "settings-about" { path = ["about"] }
            if UserDefaults.standard.string(forKey: "shot") == "settings-diag" { path = ["diag"] }
        }
        #endif
    }

    private var version: String { Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "" }

    @ViewBuilder private func page(_ p: String) -> some View {
        switch p {
        case "lib": TVLibPage(lib: lib)
        case "over": TVOverPage(lib: lib)
        case "account":
            TVSettingsPage(title: "Účet", note: "Prihlásenie do cloudu. Po odhlásení sa prihlásite znova QR kódom z iPhonu alebo ručne.") {
                Button {} label: { TVRowLabel(name: "Používateľ", value: lib.dav.user) }
                Button {} label: { TVRowLabel(name: "Server", value: lib.dav.server) }
                Button(role: .destructive) { store.logout() } label: { TVRowLabel(name: "Odhlásiť", icon: "") }
            }
        case "diag": TVDiagPage(lib: lib)
        default:
            TVSettingsPage(title: "O aplikácii", note: "Na Apple TV sa dokumenty iba zobrazujú, nič sa neupravuje.") {
                Button {} label: { TVRowLabel(name: "Aplikácia", value: "Rundown Companion") }
                Button { taps += 1; if taps >= 5 { taps = 0; path.append("diag") } } label: { TVRowLabel(name: "Verzia", value: version) }
                Button {} label: { TVRowLabel(name: "Vývojár", value: "CREATIVISION s.r.o.") }
                Button {} label: { TVRowLabel(name: "E-mail", value: TVContact.mail) }
                TVQR(text: "mailto:\(TVContact.mail)?subject=Rundown%20Companion%20\(version)%20(Apple%20TV)", caption: "Naskenujte iPhonom a napíšte vývojárovi")
            }
            .onAppear { taps = 0 }
        }
    }
}

enum TVContact { static let mail = "domansky@creativision.sk" }

/// QR kód na bielej doštičke (TV nevie posielať e-maily, urobí to iPhone).
struct TVQR: View {
    let text: String
    let caption: String
    var size: CGFloat = 280
    var body: some View {
        VStack(spacing: 14) {
            if let i = PairServer.makeQR(text) {
                Image(uiImage: i).interpolation(.none).resizable().scaledToFit().frame(width: size, height: size)
                    .padding(18).background(Color.white, in: RoundedRectangle(cornerRadius: 24, style: .continuous))
            }
            Text(caption).font(.caption2.weight(.semibold)).multilineTextAlignment(.center)
        }
        .frame(maxWidth: .infinity)
        .padding(.top, 20)
    }
}

/// Diagnostika: iba verzie, počty a stavy – žiadne mená, názvy, adresy ani heslá.
struct TVDiagPage: View {
    @ObservedObject var lib: LibStore
    @State private var plans = "zisťujem…"

    private var rows: [(String, String)] {
        let info = Bundle.main.infoDictionary
        let docs = lib.docs
        let count = { (k: String) in "\(docs.filter { $0.kind == k }.count)" }
        let err = lib.err.replacingOccurrences(of: "https?://\\S+", with: "(adresa)", options: .regularExpression)
        return [
            ("Verzia", "\(info?["CFBundleShortVersionString"] as? String ?? "?") (\(info?["CFBundleVersion"] as? String ?? "?"))"),
            ("Systém", "tvOS \(UIDevice.current.systemVersion)"),
            ("Spojenie", lib.offline ? "bez spojenia" : "v poriadku"),
            ("Knižnice", "\(lib.libs.count)"),
            ("Posledná aktualizácia", lib.updated.map(TVWhen.text) ?? "nikdy"),
            ("Scenáre / prezentácie / dispozície", "\(count("scen")) / \(count("pres")) / \(count("dispo"))"),
            ("Nájdené kalendáre", plans),
            ("Posledná chyba", err.isEmpty ? "žiadna" : String(err.prefix(120))),
        ]
    }

    var body: some View {
        TVSettingsPage(title: "Diagnostika", note: "Iba verzie, počty a stavy. Žiadne mená, adresy ani heslá.", qr: mail, qrNote: "Naskenujte iPhonom a pošlite diagnostiku vývojárovi") {
            ForEach(rows, id: \.0) { r in Button {} label: { TVRowLabel(name: r.0, value: r.1) } }
        }
        .task {
            let all = await TVOverPage.find(lib)
            let with = lib.libs.filter { l in all.contains { $0.path.hasPrefix(l.path + "/") } }.count
            plans = all.isEmpty ? "nenašiel sa žiadny" : "\(all.count) (v \(with) z \(lib.libs.count) knižníc)"
        }
    }

    private var mail: String {
        let body = rows.map { "\($0.0): \($0.1)" }.joined(separator: "\n")
        let enc = { (s: String) in s.addingPercentEncoding(withAllowedCharacters: .alphanumerics) ?? "" }
        return "mailto:\(TVContact.mail)?subject=\(enc("Rundown Companion Apple TV – diagnostika"))&body=\(enc(body))"
    }
}

struct TVLibPage: View {
    @ObservedObject var lib: LibStore
    var body: some View {
        TVSettingsPage(title: "Knižnica", note: "Vybraná knižnica určuje, čo sa zobrazuje v dokumentoch a v kalendári.") {
            ForEach(lib.libs, id: \.path) { l in
                Button { Task { await lib.select(l) } } label: { TVRowLabel(name: l.name, icon: l.path == lib.lib?.path ? "checkmark" : "") }
            }
        }
    }
}

struct TVOverPage: View {
    @ObservedObject var lib: LibStore
    @State private var plans: [OverRef]?
    @State private var over: Set<String> = []
    @AppStorage("tvOverStamp") private var overStamp = 0
    private var open: String { lib.lib?.path ?? "" }
    @AppStorage("tvPlan") private var chosen = ""
    private var shown: String? { let a = lib.docs("plan").filter { $0.file != nil }; return (a.first { $0.id == chosen } ?? a.first)?.file?.path }
    private var others: [OverRef] { (plans ?? []).filter { $0.path != shown } }     // všetky kalendáre okrem práve zobrazeného

    var body: some View {
        TVSettingsPage(title: "Prekrytie kalendárov",
                       note: "Vyberte, čo sa má prekryť v kalendári knižnice \(lib.lib?.name ?? ""). Výber sa pamätá pre každú knižnicu zvlášť.") {
            if plans == nil { Button {} label: { TVRowLabel(name: "Hľadám kalendáre…") } }
            else if others.isEmpty { Button {} label: { TVRowLabel(name: "Iný kalendár sa nenašiel.") } }
            ForEach(others) { r in
                Button { toggle(r) } label: { TVRowLabel(name: r.title, value: over.contains(r.path) ? "Zapnuté" : "Vypnuté", sub: r.lib) }
            }
        }
        .task {
            over = Set(TVOver.saved(open).map { $0.path })
            plans = lib.dav.cache.json("plans", [OverRef].self)
            plans = await TVOverPage.find(lib)
        }
    }

    /// Kalendáre zo všetkých knižníc (bez spojenia uložený zoznam).
    @MainActor static func find(_ lib: LibStore) async -> [OverRef] {
        var all: [OverRef] = [], bad = false
        for l in lib.libs {
            do { all += try await PlanOver.plans(lib.dav, l) } catch { bad = true }
        }
        if !bad { lib.dav.cache.putJSON("plans", all) }
        return bad && all.isEmpty ? (lib.dav.cache.json("plans", [OverRef].self) ?? []) : all
    }

    private func toggle(_ r: OverRef) {
        if over.contains(r.path) { over.remove(r.path) } else { over.insert(r.path) }
        let missing = TVOver.saved(open).filter { s in over.contains(s.path) && !(plans ?? []).contains { $0.path == s.path } }   // teraz nenájdené
        TVOver.save(missing + (plans ?? []).filter { over.contains($0.path) }, open)
        overStamp += 1
    }
}

/// Krátke hlásenia dole na obrazovke (ako na Macu a iPhone). Na ikone appky sa nič neukazuje.
struct TVNotices: ViewModifier {
    @ObservedObject var lib: LibStore
    @State private var text = ""
    @State private var icon = ""
    @State private var seen: [String: String] = [:]        // dokument → verzia súboru
    @State private var seenLib = ""
    @State private var shown = 0

    func body(content: Content) -> some View {
        content
            .overlay(alignment: .bottom) {
                if !text.isEmpty {
                    HStack(spacing: 18) {
                        Image(systemName: icon).font(.system(size: 30, weight: .bold))
                        Text(text).font(.callout.weight(.semibold)).lineLimit(2)
                    }
                    .foregroundStyle(.white)
                    .padding(.horizontal, 40).padding(.vertical, 24)
                    .background(Color(red: 0.19, green: 0.13, blue: 0.48).opacity(0.94), in: Capsule())
                    .overlay(Capsule().strokeBorder(Color.white.opacity(0.45), lineWidth: 2))
                    .shadow(color: .black.opacity(0.4), radius: 24, y: 12)
                    .padding(.bottom, 40)
                    .transition(.move(edge: .bottom).combined(with: .opacity))
                    .allowsHitTesting(false)
                }
            }
            .animation(.spring(response: 0.4, dampingFraction: 0.8), value: text)
            .onChange(of: lib.offline) { _, off in show(off ? "Bez spojenia, zobrazuje sa uložený stav." : "Spojenie s cloudom je obnovené.", off ? "wifi.slash" : "wifi") }
            .onChange(of: lib.err) { _, e in if !e.isEmpty { show(e, "exclamationmark.triangle.fill") } }
            .onChange(of: lib.note) { _, n in if !n.isEmpty { show(n, "info.circle.fill") } }
            .onChange(of: lib.loading) { _, on in if !on { changes() } }
            #if targetEnvironment(simulator)
            .task {
                guard UserDefaults.standard.string(forKey: "shot") == "colors" else { return }
                try? await Task.sleep(nanoseconds: 26_000_000_000)
                show("Zmenený dokument: Penzión Vzor", "arrow.triangle.2.circlepath")
            }
            #endif
    }

    /// Po obnovení z cloudu povie, čo pribudlo alebo sa zmenilo (porovnáva v rámci tej istej knižnice).
    private func changes() {
        let path = lib.lib?.path ?? ""
        var now: [String: String] = [:], fresh: [String] = [], changed: [String] = []
        for d in lib.docs {
            guard let f = d.file else { continue }
            now[f.path] = f.etag
            if path != seenLib || seen.isEmpty { continue }
            if let old = seen[f.path] { if !old.isEmpty && !f.etag.isEmpty && old != f.etag { changed.append(d.title) } }
            else { fresh.append(d.title) }
        }
        seen = now; seenLib = path
        let list = { (a: [String]) in a.count > 2 ? "\(a[0]), \(a[1]) a ďalšie (\(a.count - 2))" : a.joined(separator: ", ") }
        if !changed.isEmpty { show("Zmenený dokument: " + list(changed), "arrow.triangle.2.circlepath") }
        else if !fresh.isEmpty { show("Nový dokument: " + list(fresh), "plus.circle.fill") }
    }

    private func show(_ s: String, _ i: String) {
        text = s; icon = i; shown += 1
        let my = shown
        Task { try? await Task.sleep(nanoseconds: 6_000_000_000); if my == shown { text = "" } }
    }
}
