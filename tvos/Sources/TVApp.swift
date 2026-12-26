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
    @State private var tab = 0
    init(dav: Dav) { self.dav = dav; _lib = StateObject(wrappedValue: LibStore(dav: dav)) }

    var body: some View {
        TabView(selection: $tab) {
            TVLibrary().tvBackdrop().tabItem { Label("Knižnica", systemImage: "books.vertical") }.tag(0)
            TVPlan().tvBackdrop().tabItem { Label("Kalendár", systemImage: "calendar") }.tag(1)
            TVSettings().tvBackdrop().tabItem { Label("Nastavenia", systemImage: "gearshape") }.tag(2)
        }
        .environmentObject(lib)
        .task {
            await lib.start()
            #if targetEnvironment(simulator)
            let shot = UserDefaults.standard.string(forKey: "shot")
            if shot == "plan" || shot == "over" || shot == "month" { tab = 1 }
            UserDefaults.standard.set(shot == "month" ? 1 : 0, forKey: "tvCalMode")
            if shot == "settings" { tab = 2 }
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

struct TVSettings: View {
    @EnvironmentObject var store: Store
    @EnvironmentObject var lib: LibStore
    @State private var plans: [OverRef]?
    @State private var over: Set<String> = []
    private var open: String { lib.lib?.path ?? "" }
    private var others: [OverRef] { (plans ?? []).filter { !$0.path.hasPrefix(open + "/") } }     // kalendáre iných knižníc
    @AppStorage("tvOverStamp") private var overStamp = 0

    private func toggle(_ r: OverRef) {
        if over.contains(r.path) { over.remove(r.path) } else { over.insert(r.path) }
        let missing = TVOver.saved(open).filter { s in over.contains(s.path) && !(plans ?? []).contains { $0.path == s.path } }   // teraz nenájdené
        TVOver.save(missing + (plans ?? []).filter { over.contains($0.path) }, open)
        overStamp += 1
    }

    private func find() async {
        if plans == nil { plans = lib.dav.cache.json("plans", [OverRef].self) }
        var all: [OverRef] = [], bad = false
        for l in lib.libs {
            do { all += try await PlanOver.plans(lib.dav, l) } catch { bad = true }
        }
        if Task.isCancelled { return }
        if !bad { lib.dav.cache.putJSON("plans", all) }
        if !bad || !all.isEmpty || plans == nil { plans = all }
    }
    var body: some View {
        List {
            Section("Knižnica") {
                ForEach(lib.libs) { l in
                    Button { Task { await lib.select(l) } } label: {
                        HStack { Text(l.name); Spacer(); if l.path == lib.lib?.path { Image(systemName: "checkmark") } }
                    }
                }
                Button("Obnoviť z cloudu") { Task { await lib.reload() } }
            }
            Section("Prekrytie kalendárov v knižnici \(lib.lib?.name ?? "")") {
                if plans == nil { HStack(spacing: 16) { ProgressView(); Text("Hľadám kalendáre v knižniciach…").foregroundStyle(.secondary) } }
                else if others.isEmpty { Text("V iných knižniciach nie je kalendár.").foregroundStyle(.secondary) }
                ForEach(others) { r in
                    Button { toggle(r) } label: {
                        HStack {
                            VStack(alignment: .leading) { Text(r.title); Text(r.lib).font(.caption).foregroundStyle(.secondary) }
                            Spacer()
                            Image(systemName: over.contains(r.path) ? "checkmark.circle.fill" : "circle")
                        }
                    }
                }
                Text("Výber sa pamätá pre každú knižnicu zvlášť. Inú nastavíte, keď ju vyššie otvoríte. Prekryté výroby sú priesvitné, s prerušovaným okrajom.").font(.caption).foregroundStyle(.secondary)
            }
            Section("Účet") {
                Text("\(lib.dav.user) · \(lib.dav.server)")
                Button("Odhlásiť", role: .destructive) { store.logout() }
            }
            Section("Appka") { Text("Verzia \(Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "")") }
        }
        .frame(maxWidth: 1200)
        .padding(30)
        .tvGlass(40)
        .task(id: lib.libs.count) { await find() }
        .task(id: open) { over = Set(TVOver.saved(open).map { $0.path }) }
        #if targetEnvironment(simulator)
        .onChange(of: plans) { _, p in   // snímky: zapnúť prekrytie cudzieho kalendára
            if UserDefaults.standard.string(forKey: "shot") == "settings", over.isEmpty, let r = p?.first(where: { !$0.path.hasPrefix(open + "/") }) { toggle(r) }
        }
        #endif
    }
}
