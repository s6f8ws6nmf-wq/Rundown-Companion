import SwiftUI

/// Hlavná obrazovka: prehliadač knižnice (ako v appke na Macu) a kalendár.
@MainActor
struct RootView: View {
    @StateObject private var lib: LibStore
    @Environment(\.scenePhase) private var phase
    @StateObject private var inbox = Inbox()
    @State private var tab = 0
    @State private var tv: TVTarget?          // QR kód z Apple TV čaká na potvrdenie
    @State private var tvNote = ""
    init(dav: Dav) { _lib = StateObject(wrappedValue: LibStore(dav: dav)) }
    var body: some View {
        TabView(selection: $tab) {
            BrowserTab().tabItem { Label("Knižnica", systemImage: "books.vertical") }.tag(0)
            KonceptTab().tabItem { Label("Koncept", systemImage: "lightbulb") }.tag(1)
            PlanTab().tabItem { Label("Kalendár", systemImage: "calendar") }.tag(2)
        }
        .environmentObject(inbox)
        .onOpenURL { u in if u.isFileURL { tab = 1; inbox.take(u) } else if let t = TVTarget(u) { tv = t } }
        .alert("Prihlásiť Apple TV?", isPresented: Binding(get: { tv != nil }, set: { if !$0 { tv = nil } }), presenting: tv) { t in
            Button("Prihlásiť Apple TV") { Task { tvNote = await t.send() } }
            Button("Zrušiť", role: .cancel) {}
        } message: { t in Text("Zariadeniu na adrese \(t.ip) sa pošle prihlásenie do vášho cloudu. Potvrďte iba vtedy, keď ste kód naskenovali zo svojej televízie.") }
        .alert(tvNote, isPresented: Binding(get: { !tvNote.isEmpty }, set: { if !$0 { tvNote = "" } })) { Button("OK", role: .cancel) {} }
        .tint(.rdAcc)
        .environmentObject(lib)
        .task { CalLink.shared.dav = lib.dav; CalLink.shared.loadMine(); await lib.start() }
        .onChange(of: phase) { p in if p == .active { CalLink.shared.loadMine(); Task { await lib.wake() } } }
    }
}

/// Otvorená knižnica – veľký názov, ťuknutím sa prepne.
struct LibBanner: View {
    @ObservedObject var lib: LibStore
    var body: some View {
        Menu {
            LibMenuItems(lib: lib)
        } label: {
            HStack(spacing: 12) {
                Image(systemName: "books.vertical").font(.title3).foregroundColor(.accentColor)
                VStack(alignment: .leading, spacing: 1) {
                    Text(lib.offline ? "Bez pripojenia – uložený stav" : "Otvorená knižnica").font(.caption).foregroundColor(lib.offline ? .orange : .secondary)
                    Text(lib.lib?.name ?? (lib.err.isEmpty ? "Načítavam…" : "—")).font(.headline).foregroundColor(.primary)
                }
                Spacer(minLength: 0)
                if lib.loading { ProgressView() } else { Image(systemName: "chevron.up.chevron.down").font(.footnote).foregroundColor(.secondary) }
            }
            .padding(.horizontal, 14).padding(.vertical, 10)
            .glass(16)
        }
    }
}

struct LibMenuItems: View {
    @ObservedObject var lib: LibStore
    var body: some View {
        ForEach(lib.libs) { l in
            Button { Task { await lib.select(l) } } label: {
                if lib.lib?.id == l.id { Label(l.name, systemImage: "checkmark") } else { Text(l.name) }
            }
        }
    }
}

struct Empty: View {
    let text: String
    @EnvironmentObject var lib: LibStore
    var body: some View {
        VStack(spacing: 8) {
            if lib.loading { ProgressView() }
            Text(lib.loading ? "Načítavam…" : (lib.err.isEmpty ? text : lib.err)).foregroundColor(lib.err.isEmpty ? .secondary : .red).multilineTextAlignment(.center)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 20)
    }
}

/// Kalendár výrob knižnice – otvorí sa rovno, pri viacerých kalendároch je výber v lište.
struct PlanTab: View {
    @EnvironmentObject var lib: LibStore
    @State private var settings = false
    @State private var export = false
    @State private var linking = false
    @AppStorage("plan.pick") private var pick = ""
    @ObservedObject private var lic = Licence.shared
    var body: some View {
        let plans = lib.docs("plan")
        let cur = plans.first { $0.id == pick } ?? plans.max { ($0.modified ?? .distantPast) < ($1.modified ?? .distantPast) }
        let project = cur.map { $0.docId.isEmpty ? $0.id : $0.docId } ?? ""
        let access = cur == nil ? Access.full : lic.access(.plan, project)
        let open = access == .full || access == .trial
        NavigationStack {
            Group {
                if let d = cur, open { PlanView(dav: lib.dav, doc: d).id(d.id) }
                else if cur != nil { VStack { LibBanner(lib: lib).padding(14); PaywallView(module: .plan, project: project) } }
                else { ScrollView { VStack(spacing: 14) { LibBanner(lib: lib); Empty(text: "V tejto knižnici nie je kalendár.") }.padding(14) }.refreshable { await lib.reload() } }
            }
            .glassScreen()
            .navigationTitle(cur?.title ?? "Kalendár")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarLeading) {
                    Menu {
                        Section("Knižnica") { LibMenuItems(lib: lib) }
                        if plans.count > 1 {
                            Section("Kalendár") {
                                ForEach(plans) { p in
                                    Button { pick = p.id } label: { if p.id == cur?.id { Label(p.title, systemImage: "checkmark") } else { Text(p.title) } }
                                }
                            }
                        }
                    } label: { Image(systemName: "books.vertical") }
                }
                if cur != nil && open { ToolbarItem(placement: .navigationBarTrailing) { Button { linking = true } label: { Image(systemName: "calendar.badge.plus") }.accessibilityLabel("Kalendár v iPhone") } }
                if cur != nil && open { ToolbarItem(placement: .navigationBarTrailing) { Button { export = true } label: { Image(systemName: "square.and.arrow.up") }.accessibilityLabel("Export kalendára") } }
                ToolbarItem(placement: .navigationBarTrailing) { Button { settings = true } label: { Image(systemName: "slider.horizontal.3") } }
            }
            .sheet(isPresented: $settings) { SettingsView() }
            .sheet(isPresented: $linking) { NavigationStack { CalLinkView().toolbar { ToolbarItem(placement: .confirmationAction) { Button("Hotovo") { linking = false } } } } }
            .sheet(isPresented: $export) { if let d = cur { PlanExportView(dav: lib.dav, doc: d, trial: access == .trial) } }
        }
    }
}

struct SettingsView: View {
    @EnvironmentObject var store: Store
    @EnvironmentObject var lib: LibStore
    @Environment(\.dismiss) private var dismiss
    @State private var confirm = false
    @State private var size = 0
    @AppStorage("planDesign") private var planDesign = "modern"
    @AppStorage("planYear") private var planYear = 0
    @AppStorage("weekStart") private var weekStart = "mon"
    @AppStorage("planView") private var planView = 0
    @AppStorage("planMonth") private var planMonth = "cards"
    @AppStorage("theme") private var theme = "auto"
    @State private var vimeo = ""
    @State private var hasVimeo = !Transcripts.ownVimeo.isEmpty
    @State private var taps = 0          // diagnostika sa ukáže po 5 ťuknutiach na verziu
    var body: some View {
        NavigationStack {
            GlassList {
                Section("Knižnica") {
                    ForEach(lib.libs) { l in
                        Button { Task { await lib.select(l) } } label: {
                            HStack { Text(l.name).foregroundColor(.primary); Spacer(minLength: 0); if lib.lib?.id == l.id { Image(systemName: "checkmark") } }
                        }
                    }
                    Button { Task { await lib.reload() } } label: { Label(lib.loading ? "Načítavam…" : "Obnoviť zoznam", systemImage: "arrow.clockwise") }
                }
                Section("Vzhľad") {
                    Picker("Vzhľad", selection: $theme) { Text("Automaticky (podľa systému)").tag("auto"); Text("Svetlý").tag("light"); Text("Tmavý").tag("dark") }
                }
                Section(header: Text("Kalendár"), footer: Text("Dizajn a rozpätie roka platia pre export – A4 na šírku, celý rok na jednej strane.")) {
                    NavigationLink("Kalendár v iPhone") { CalLinkView() }
                    Picker("Predvolené zobrazenie", selection: $planView) { Text("Mesiac").tag(0); Text("Týždeň").tag(1); Text("Deň").tag(4); Text("Rok").tag(2); Text("Výroby").tag(3) }
                    Picker("Zobrazenie mesiaca", selection: $planMonth) { Text("Mesiac").tag("cards"); Text("Mesiac kompaktný").tag("grid") }
                    Picker("Dizajn exportu", selection: $planDesign) { Text("Štandard").tag("standard"); Text("Moderný").tag("modern") }
                    Picker("Rozpätie roka", selection: $planYear) {
                        Text("Podľa kalendára").tag(0)
                        ForEach(1...12, id: \.self) { m in Text("\(monthNames[m - 1].lowercased()) – \(monthNames[(m + 10) % 12].lowercased())").tag(m) }
                    }
                    Picker("Začiatok týždňa", selection: $weekStart) { Text("Pondelok").tag("mon"); Text("Nedeľa").tag("sun") }
                }
                Section(header: Text("Pamäť telefónu"), footer: Text("Knižnice, dokumenty a PDF, ktoré ste otvorili, ostávajú v telefóne – ukážu sa hneď a fungujú aj bez internetu. Zmeny sa sťahujú na pozadí.")) {
                    HStack { Text("Stiahnuté"); Spacer(minLength: 0); Text(ByteCountFormatter.string(fromByteCount: Int64(size), countStyle: .file)).foregroundColor(.secondary) }
                    Button("Vymazať stiahnuté súbory", role: .destructive) { DiskCache.clearAll(); size = DiskCache.size() }
                }
                Section(header: Text("Prepisy videí"), footer: Text("Vimeo token (developer.vimeo.com, stačí právo Private). Uloží sa iba do Kľúčenky tohto iPhonu. Bez neho sa použije vstavaný.")) {
                    if hasVimeo {
                        Button("Zmazať môj Vimeo token", role: .destructive) { Transcripts.setVimeo(""); hasVimeo = false }
                    } else {
                        SecureField("Vimeo token", text: $vimeo).textInputAutocapitalization(.never).autocorrectionDisabled()
                        Button("Uložiť token") { Transcripts.setVimeo(vimeo); vimeo = ""; hasVimeo = !Transcripts.ownVimeo.isEmpty }.disabled(vimeo.trimmingCharacters(in: .whitespaces).isEmpty)
                    }
                }
                Section("Cloud") {
                    Text(store.dav?.server ?? "").font(.footnote).foregroundColor(.secondary)
                    Button("Odpárovať iPhone", role: .destructive) { confirm = true }
                }
                Section {
                    Text("Pokročilé úpravy sa robia v appke na Macu.").font(.footnote).foregroundColor(.secondary)
                    Text("Verzia " + (Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "")).font(.footnote).foregroundColor(.secondary)
                        .frame(maxWidth: .infinity, alignment: .leading).contentShape(Rectangle()).onTapGesture { taps += 1 }
                    if taps >= 5 { NavigationLink("Diagnostika") { DiagView() }.font(.footnote) }
                }
            }
            .task { size = DiskCache.size() }
            .navigationTitle("Nastavenia")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .navigationBarTrailing) { Button("Hotovo") { dismiss() } } }
            .confirmationDialog("Odpárovať iPhone od cloudu?", isPresented: $confirm, titleVisibility: .visible) {
                Button("Odpárovať", role: .destructive) { dismiss(); store.logout() }
                Button("Zrušiť", role: .cancel) {}
            }
        }
    }
}
