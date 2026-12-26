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
                Text("Rundown").font(.largeTitle.bold())
                Text("1. V iPhone musíte byť prihlásený v appke Rundown.").font(.title3)
                Text("2. Naskenujte kód fotoaparátom iPhonu a otvorte ho v appke Rundown.").font(.title3)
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
            if shot == "plan" { tab = 1 }
            if shot == "settings" { tab = 2 }
            #endif
        }
        .onChange(of: phase) { _, p in if p == .active { Task { await lib.wake() } } }
    }
}

struct TVSettings: View {
    @EnvironmentObject var store: Store
    @EnvironmentObject var lib: LibStore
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
            Section("Účet") {
                Text("\(lib.dav.user) · \(lib.dav.server)")
                Button("Odhlásiť", role: .destructive) { store.logout() }
            }
            Section("Appka") { Text("Verzia \(Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "")") }
        }
        .frame(maxWidth: 1200)
        .padding(30)
        .tvGlass(40)
    }
}
