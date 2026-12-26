import SwiftUI
import UIKit
import PhotosUI

// Záložka Koncept. Koncept = obyčajný scenár (.rundown) s poľom `concept` – rovnaký, aký pozná Mac.
// Celá funkcia je v Concept.swift a WhatsApp.swift (+ `KonceptTab` v RootView), dá sa zmazať bez zásahu do zvyšku.

/// Súbor poslaný do appky (export chatu z WhatsAppu).
@MainActor
final class Inbox: ObservableObject {
    @Published var chat: WAChat?
    @Published var error = ""
    func take(_ url: URL) {
        guard url.isFileURL else { return }
        do { chat = try WhatsApp.open(url); error = "" } catch { self.error = error.localizedDescription }
        if url.path.contains("/Inbox/") { try? FileManager.default.removeItem(at: url) }
    }
}

struct ConceptOpen: Hashable {
    let doc: DocInfo
    var chat: UUID? = nil
}

struct KonceptTab: View {
    @EnvironmentObject var lib: LibStore
    @EnvironmentObject var inbox: Inbox
    @State private var path: [ConceptOpen] = []
    @State private var ask = false
    @State private var incoming: [UUID: WAChat] = [:]
    @State private var picking: WAChat?          // export chatu čaká na výber správ
    @State private var chosen: WAChat?           // vybraté správy čakajú na koncept
    @State private var busy = false
    @State private var removing: DocInfo?

    private var drafts: [DocInfo] { scen.filter { $0.scenes == 0 } }
    private var done: [DocInfo] { scen.filter { $0.scenes > 0 } }
    private var scen: [DocInfo] { lib.docs("scen").filter { $0.file != nil }.sorted { ($0.modified ?? .distantPast) > ($1.modified ?? .distantPast) } }

    var body: some View {
        NavigationStack(path: $path) {
            GlassList {
                Section {
                    LibBanner(lib: lib).listRowInsets(EdgeInsets()).listRowBackground(Color.clear)
                }
                if let c = chosen {
                    Section {
                        Text("Vybraté správy: \(c.messages.count). Ťuknite na koncept, kam ich vložiť, alebo vytvorte nový.").font(.subheadline)
                        Button("Zahodiť správy", role: .destructive) { chosen = nil }
                    }
                }
                Section {
                    Button { ask = true } label: { Label(busy ? "Vytváram…" : "Nový koncept", systemImage: "plus") }.disabled(busy || lib.lib == nil)
                }
                Section("Koncepty") {
                    if drafts.isEmpty { Text(lib.loading ? "Načítavam…" : "Zatiaľ žiadny koncept.").foregroundColor(.secondary) }
                    ForEach(drafts) { row($0) }
                }
                if !done.isEmpty {
                    Section("Scenáre s obsahom") { ForEach(done) { row($0) } }
                }
            }
            .navigationTitle("Koncept")
            .navigationDestination(for: ConceptOpen.self) { o in
                ConceptView(dav: lib.dav, doc: o.doc, chat: o.chat.flatMap { incoming[$0] }, used: { if let id = o.chat { incoming[id] = nil } })
            }
            .refreshable { await lib.reload() }
            .sheet(isPresented: $ask) { NewConcept { n in Task { await create(n) } }.environmentObject(lib) }
            .alert("Nepodarilo sa", isPresented: Binding(get: { !inbox.error.isEmpty }, set: { if !$0 { inbox.error = "" } })) {
                Button("OK", role: .cancel) {}
            } message: { Text(inbox.error) }
            .sheet(item: $picking) { c in WAPick(chat: c) { chosen = $0 } }
            .onAppear { take() }
            .onChange(of: inbox.chat?.id) { _ in take() }
            .onChange(of: lib.lib?.path) { _ in path = [] }
        }
    }

    private func take() {
        guard let c = inbox.chat else { return }
        inbox.chat = nil; path = []; picking = c
    }

    private func row(_ d: DocInfo) -> some View {
        Button { open(d) } label: {
            HStack(spacing: 10) {
                Image(systemName: "lightbulb").foregroundColor(.rdAcc)
                VStack(alignment: .leading, spacing: 1) {
                    Text(d.title).foregroundColor(.primary)
                    if !d.ep.isEmpty { Text(d.ep).font(.caption).foregroundColor(.secondary) }
                }
                Spacer(minLength: 0)
                Image(systemName: "chevron.right").font(.footnote).foregroundColor(.secondary)
            }
        }
        .swipeActions { Button { removing = d } label: { Label("Zmazať", systemImage: "trash") }.tint(.red) }
        .removeDialog(d, Binding(get: { removing?.id == d.id }, set: { if !$0 { removing = nil } }), lib)
    }

    private func open(_ d: DocInfo) {
        var o = ConceptOpen(doc: d)
        if let c = chosen { incoming[c.id] = c; o.chat = c.id; chosen = nil }
        path.append(o)
    }

    private func create(_ form: NewConceptForm) async {
        let n = form.title.trimmingCharacters(in: .whitespacesAndNewlines).replacingOccurrences(of: "/", with: "-")
        guard !n.isEmpty, let l = lib.lib else { return }
        if lib.docs.contains(where: { $0.folder.name.lowercased() == n.lowercased() }) { inbox.error = "Scenár s týmto názvom už existuje."; return }
        busy = true
        defer { busy = false }
        do {
            guard let text = RDJS.shared.call("rdNewScenario", [l.name, n]),
                  var o = (try? JSONSerialization.jsonObject(with: Data(text.utf8))) as? [String: Any] else { throw rdError("Nový koncept sa nepodarilo vytvoriť. \(RDJS.shared.lastError)") }
            let secs: Any = (try? JSONSerialization.jsonObject(with: Data((RDJS.shared.call("rdShape", ["[]"]) ?? "[]").utf8))) ?? [Any]()
            o["concept"] = ["m": nowMs(), "sections": secs]
            o["season"] = form.season; o["episode"] = form.episode
            let folder = l.path + "/" + n
            var nc = (o["nextcloud"] as? [String: Any]) ?? [:]
            nc["dir"] = form.dir.isEmpty ? "/" + folder + "/PODKLADY" : form.dir
            o["nextcloud"] = nc
            try await lib.dav.mkcol(folder)
            try await lib.dav.put(folder + "/" + n + ".rundown", try JSONSerialization.data(withJSONObject: o))
            await lib.reload(force: false)
            if let d = lib.docs.first(where: { $0.folder.path == folder }) {
                WAWeb.bind(d.docId, form.groups)
                if let p = lib.docs.first(where: { $0.id == form.pres }) { await lib.setLink(p, to: d) }
                open(d)
            }
        } catch { inbox.error = error.localizedDescription }
    }
}

struct NewConceptForm { var title = "", season = "", episode = "", pres = "", groups: [String] = [], dir = "" }

/// Výber priečinka v cloude (prechádzanie, nový priečinok). Vráti cestu so začiatočnou lomkou, ako ju ukladá Mac.
struct CloudFolderPicker: View {
    let dav: Dav
    let start: String
    let done: (String) -> Void
    @Environment(\.dismiss) private var dismiss
    @State private var cur: String? = nil
    @State private var dirs: [DavItem] = []
    @State private var busy = true
    @State private var error = ""
    @State private var ask = false
    @State private var name = ""

    private var path: String { cur ?? start.trimmingCharacters(in: CharacterSet(charactersIn: "/")) }
    private func parent(_ p: String) -> String { p.split(separator: "/").dropLast().joined(separator: "/") }

    var body: some View {
        NavigationStack {
            GlassList {
                Section(header: Text("/" + path)) {
                    if !path.isEmpty { Button { cur = parent(path) } label: { Label("O úroveň vyššie", systemImage: "arrow.up") } }
                    if busy { ProgressView() }
                    ForEach(dirs, id: \.path) { d in Button { cur = d.path } label: { Label(d.name, systemImage: "folder") } }
                    if !busy && dirs.isEmpty && error.isEmpty { Text("Žiadne podpriečinky.").foregroundColor(.secondary) }
                    if !error.isEmpty { Text(error).foregroundColor(.red) }
                }
                Section { Button { name = ""; ask = true } label: { Label("Nový priečinok…", systemImage: "folder.badge.plus") } }
            }
            .navigationTitle("Priečinok v cloude")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Zrušiť") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) { Button("Vybrať") { done("/" + path); dismiss() }.disabled(busy || path.isEmpty) }
            }
            .task(id: path) { await load() }
            .alert("Nový priečinok", isPresented: $ask) {
                TextField("Názov", text: $name)
                Button("Vytvoriť") { Task { await create() } }
                Button("Zrušiť", role: .cancel) {}
            }
        }
    }

    private func load() async {
        busy = true; error = ""; dirs = []
        let p = path
        do {
            let items = try await dav.list(p)
            if p != path { return }
            dirs = items.filter { $0.isDir && !$0.name.hasPrefix(".") }.sorted { $0.name.localizedStandardCompare($1.name) == .orderedAscending }
        } catch DavError.http(let c) where c == 404 && !p.isEmpty {
            cur = parent(p); return          // priečinok ešte neexistuje – ukáže sa nadradený
        } catch { if p == path { self.error = error.localizedDescription } }
        busy = false
    }

    private func create() async {
        let n = name.trimmingCharacters(in: .whitespacesAndNewlines).replacingOccurrences(of: "/", with: "-")
        if n.isEmpty { return }
        let p = path.isEmpty ? n : path + "/" + n
        do { try await dav.mkcol(p); cur = p } catch { self.error = error.localizedDescription }
    }
}

/// Hlavička nového konceptu: knižnica, názov, séria a diel, prezentácia, WhatsApp skupina.
struct NewConcept: View {
    let done: (NewConceptForm) -> Void
    @EnvironmentObject var lib: LibStore
    @Environment(\.dismiss) private var dismiss
    @State private var f = NewConceptForm()
    @State private var folder = false

    private var defaultDir: String {
        let n = f.title.trimmingCharacters(in: .whitespacesAndNewlines).replacingOccurrences(of: "/", with: "-")
        return "/" + (lib.lib?.path ?? "") + "/" + (n.isEmpty ? "<názov>" : n) + "/PODKLADY"
    }

    var body: some View {
        NavigationStack {
            GlassForm {
                Section("Knižnica") {
                    Picker("Knižnica", selection: Binding(get: { lib.lib?.path ?? "" }, set: { p in f.pres = ""; if let l = lib.libs.first(where: { $0.path == p }) { Task { await lib.select(l) } } })) {
                        ForEach(lib.libs) { Text($0.name).tag($0.path) }
                    }
                }
                Section(header: Text("Priečinok v cloude"), footer: Text("Sem sa nahrávajú všetky fotky a súbory konceptu.")) {
                    Text(f.dir.isEmpty ? defaultDir : f.dir).font(.footnote)
                    Button { folder = true } label: { Label("Vybrať priečinok", systemImage: "folder") }
                    if !f.dir.isEmpty { Button("Predvolený priečinok") { f.dir = "" } }
                }
                Section("Hlavička") {
                    TextField("Názov epizódy", text: $f.title)
                    TextField("Séria", text: $f.season).keyboardType(.numberPad)
                    TextField("Diel", text: $f.episode).keyboardType(.numberPad)
                }
                Section("Prezentácia") {
                    Picker("Prezentácia", selection: $f.pres) {
                        Text("Bez prezentácie").tag("")
                        ForEach(lib.docs("pres")) { Text($0.title).tag($0.id) }
                    }
                }
                Section(header: Text("WhatsApp (skúška)"), footer: Text("Zoznam sa načíta z WhatsApp Web, vyberiete si z neho.")) {
                    WAChatPicker(names: $f.groups)
                }
            }
            .navigationTitle("Nový koncept")
            .sheet(isPresented: $folder) { CloudFolderPicker(dav: lib.dav, start: f.dir.isEmpty ? (lib.lib?.path ?? "") : f.dir) { f.dir = $0 } }
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Zrušiť") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) { Button("Vytvoriť") { dismiss(); done(f) }.disabled(f.title.trimmingCharacters(in: .whitespaces).isEmpty || lib.loading) }
            }
        }
    }
}

private func newId(_ p: String) -> String { p + String(UUID().uuidString.prefix(8)).lowercased() }
private func nowMs() -> Int64 { Int64(Date().timeIntervalSince1970 * 1000) }

struct ConceptPhoto: Identifiable {
    var id: String
    var image: UIImage?
    var raw: [String: Any]
    init(_ raw: [String: Any]) {
        self.raw = raw
        id = raw["id"] as? String ?? UUID().uuidString
        if let t = raw["thumb"] as? String, let c = t.firstIndex(of: ","), let d = Data(base64Encoded: String(t[t.index(after: c)...])) { image = UIImage(data: d)?.scaled(900) }
    }
}

private struct Target { var wa: Bool }

/// Koncept v rovnakom tvare ako na Macu (web/ai.js `shape`): blok textu s fotkami, WhatsApp v jednom texte,
/// priložené súbory, priložené prezentácie a prepisy videí z prezentácie.
struct ConceptView: View {
    let dav: Dav
    let doc: DocInfo
    var chat: WAChat? = nil
    var used: () -> Void = {}
    @EnvironmentObject var lib: LibStore

    @State private var mainRaw: [String: Any] = [:]
    @State private var waRaw: [String: Any] = [:]
    @State private var filesRaw: [String: Any] = [:]
    @State private var presRaw: [[String: Any]] = []
    @State private var mainText = ""
    @State private var waText = ""
    @State private var mainPhotos: [ConceptPhoto] = []
    @State private var waPhotos: [ConceptPhoto] = []
    @State private var files: [[String: Any]] = []
    @State private var videos: [[String: String]] = []

    @State private var message: WAMessage?
    @State private var loaded = false
    @State private var dirty = false
    @State private var status = ""
    @State private var working = false
    @State private var err = ""
    @State private var target = Target(wa: false)          // kam idú fotky
    @State private var library = false
    @State private var camera = false
    @State private var picks: [PhotosPickerItem] = []
    @State private var sheet: WAChat?
    @State private var importing = false
    @State private var importChat = false                  // import: export chatu (inak priložené súbory)
    @State private var shared: SharedFile?
    @State private var ai = false
    @State private var ncDir = ""
    @State private var folder = false
    @State private var waNote = ""
    private var uploadDir: String { ncDir.isEmpty ? "/" + doc.folder.path + "/PODKLADY" : ncDir }

    private var pres: [DocInfo] { lib.docs("pres").filter { !doc.docId.isEmpty && $0.link == doc.docId } }

    var body: some View {
        Group {
            if !err.isEmpty { Text(err).foregroundColor(.red).padding() }
            else if !loaded { ProgressView("Načítavam…") }
            else { rows }
        }
        .navigationTitle(doc.title)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .navigationBarTrailing) { Button("Uložiť") { Task { await save() } }.disabled(!dirty || working) }
        }
        .task { if !loaded { await load() } }
        .onDisappear { if dirty { Task { await save() } } }
        .navigationDestination(isPresented: $ai) { AIGenView(dav: dav, doc: doc) }
        .photosPicker(isPresented: $library, selection: $picks, maxSelectionCount: nil, selectionBehavior: .ordered, matching: .images)
        .onChange(of: picks) { p in if !p.isEmpty { picks = []; Task { await addPicked(p) } } }
        .fullScreenCover(isPresented: $camera) { CameraShot { img in camera = false; if let i = img { Task { await addShot(i) } } }.ignoresSafeArea() }
        .fileImporter(isPresented: $importing, allowedContentTypes: importChat ? [.zip, .plainText] : [.item], allowsMultipleSelection: !importChat) { r in
            guard let urls = try? r.get() else { return }
            if importChat {
                do { if let u = urls.first { sheet = try WhatsApp.open(u) } } catch { status = error.localizedDescription }
            } else { Task { await addFiles(urls) } }
        }
        .sheet(item: $sheet) { c in WAPick(chat: c) { picked in Task { await addAll([picked]) } } }
        .sheet(item: $message) { m in WASend(text: m.text) }
        .sheet(item: $shared) { f in ShareSheet(url: f.url) }
        .sheet(isPresented: $folder) { CloudFolderPicker(dav: dav, start: uploadDir) { p in ncDir = p; dirty = true; Task { await save() } } }
    }

    private var rows: some View {
        GlassList {
            if !status.isEmpty {
                Section { HStack(spacing: 10) { if working { ProgressView() }; Text(status).font(.footnote) } }
            }
            Section(header: Text("Koncept")) {
                TextField("Sem píšte nápady a podklady k epizóde…", text: edited($mainText), axis: .vertical).lineLimit(4...60)
                if !mainPhotos.isEmpty { grid($mainPhotos) }
                photoRow(wa: false)
            }
            Section(header: Text("WhatsApp")) {
                WAWebRows(doc: doc.docId, empty: waText.isEmpty && waPhotos.isEmpty, busy: working, done: { list in Task { await addAll(list) } }) {
                    Button {
                        guard let s = UIPasteboard.general.string, !s.isEmpty else { status = "Schránka je prázdna."; return }
                        sheet = WhatsApp.pasted(s)
                    } label: { Label("Vložiť skopírované správy", systemImage: "doc.on.clipboard") }
                    Button { importChat = true; importing = true } label: { Label("Otvoriť export chatu", systemImage: "square.and.arrow.down") }
                    Button { message = WAMessage(text: "") } label: { Label("Napísať do skupiny", systemImage: "paperplane") }
                    if !waText.isEmpty || !waPhotos.isEmpty {
                        Button(role: .destructive) { clearWhatsApp() } label: { Label("Vymazať správy", systemImage: "trash") }
                    }
                }
                if !waNote.isEmpty { Text(waNote).font(.footnote).foregroundColor(.secondary) }
                TextField("Sem sa natiahnu správy z vybraných konverzácií.", text: edited($waText), axis: .vertical).lineLimit(4...60)
                if !waPhotos.isEmpty { grid($waPhotos) }
                photoRow(wa: true)
            }
            Section(header: Text("Priložené súbory")) {
                ForEach(files.indices, id: \.self) { i in
                    if i < files.count {
                        HStack {
                            Button { open(files[i]) } label: { Label(files[i]["name"] as? String ?? "súbor", systemImage: "doc") }.buttonStyle(.borderless)
                            Spacer()
                            Button(role: .destructive) { files.remove(at: i); dirty = true } label: { Image(systemName: "trash") }.buttonStyle(.borderless).accessibilityLabel("Odstrániť súbor")
                        }
                    }
                }
                Button { importChat = false; importing = true } label: { Label("Pridať súbory", systemImage: "paperclip") }.disabled(working)
            }
            Section(header: Text("Priložené prezentácie")) {
                ForEach(pres) { p in
                    NavigationLink { DocView(dav: dav, path: p.file?.path ?? "", title: p.title, kind: "pres", edit: true) } label: { Label(p.title, systemImage: "rectangle.on.rectangle") }
                }
                ForEach(presRaw.indices, id: \.self) { i in
                    if let f = presRaw[i]["file"] as? [String: Any] {
                        Button { open(f) } label: { Label(f["name"] as? String ?? "prezentácia", systemImage: "doc.richtext") }
                    } else if pres.isEmpty, let l = presRaw[i]["link"] as? [String: Any] {
                        Label(l["title"] as? String ?? "Prezentácia", systemImage: "link")
                    }
                }
                NavigationLink { LinkView(doc: doc) } label: { Label(pres.isEmpty ? "Spárovať prezentáciu" : "Zmeniť spárovanie", systemImage: "link") }
            }
            Section(header: Text("Prepisy videí z prezentácie")) {
                if videos.isEmpty { Text("V pripojenej prezentácii nie sú žiadne videá.").font(.footnote).foregroundColor(.secondary) }
                ForEach(videos.indices, id: \.self) { i in
                    if i < videos.count {
                        let v = videos[i]
                        if let t = v["tr"], !t.isEmpty {
                            DisclosureGroup(v["name"] ?? "video") { Text(t).font(.footnote).textSelection(.enabled) }
                        } else {
                            VStack(alignment: .leading) { Text(v["name"] ?? "video"); Text(v["note"] ?? "načítavam…").font(.caption).foregroundColor(.secondary) }
                        }
                    }
                }
            }
            Section(header: Text("Priečinok v cloude"), footer: Text("Sem sa nahrávajú všetky fotky a súbory konceptu.")) {
                Text(uploadDir).font(.footnote)
                Button { folder = true } label: { Label("Zmeniť priečinok", systemImage: "folder") }.disabled(working)
            }
            Section(header: Text("Scenár z konceptu"), footer: Text("AI dostane všetko, čo je vyššie. Ak sa WhatsApp rozchádza s konceptom, platí koncept.")) {
                Button { Task { if await save() { ai = true } } } label: { Label("Vytvoriť scenár cez Claude", systemImage: "sparkles") }.disabled(working)
                NavigationLink { DocView(dav: dav, path: doc.file?.path ?? "", title: doc.title, kind: "scen", edit: true) } label: { Label("Otvoriť scenár", systemImage: "film") }
            }
        }
        .scrollDismissesKeyboard(.interactively)
        .task(id: pres.map(\.id)) { await loadVideos() }
    }

    /// Zmena textu z klávesnice označí koncept na uloženie.
    private func edited(_ text: Binding<String>) -> Binding<String> {
        Binding(get: { text.wrappedValue }, set: { v in if v != text.wrappedValue { text.wrappedValue = v; dirty = true } })
    }

    private func grid(_ photos: Binding<[ConceptPhoto]>) -> some View {
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 100), spacing: 8)], spacing: 8) {
            ForEach(photos.wrappedValue) { p in
                ZStack(alignment: .topTrailing) {
                    Color.secondary.opacity(0.12)          // pevná bunka – široká fotka sa oreže, neprečnieva
                        .frame(height: 100).frame(maxWidth: .infinity)
                        .overlay {
                            if let i = p.image { Image(uiImage: i).resizable().scaledToFill() }
                            else { Image(systemName: "photo") }
                        }
                        .clipShape(RoundedRectangle(cornerRadius: 10))
                        .contentShape(Rectangle())
                    Button { photos.wrappedValue.removeAll { $0.id == p.id }; dirty = true } label: {
                        Image(systemName: "xmark.circle.fill").font(.title3).foregroundStyle(.white, .black.opacity(0.6))
                    }
                    .buttonStyle(.borderless).padding(4).accessibilityLabel("Odobrať fotku")
                }
            }
        }
    }

    private func photoRow(wa: Bool) -> some View {
        HStack(spacing: 18) {
            Button { target = Target(wa: wa); library = true } label: { Label("Pridať fotky", systemImage: "photo.on.rectangle") }
            if UIImagePickerController.isSourceTypeAvailable(.camera) { Button { target = Target(wa: wa); camera = true } label: { Label("Odfotiť", systemImage: "camera") } }
            Spacer(minLength: 0)
        }
        .buttonStyle(.borderless).disabled(working)
    }

    private func clearWhatsApp() {
        waText = ""; waPhotos = []; waNote = ""
        waRaw["seen"] = [String](); waRaw["miss"] = [String](); waRaw["items"] = [Any](); waRaw["photos"] = [Any]()
        for g in WAWeb.groups(doc.docId) { UserDefaults.standard.removeObject(forKey: "waweb.seen." + WAWeb.slot(doc.docId, g)); UserDefaults.standard.removeObject(forKey: "waweb.last." + WAWeb.slot(doc.docId, g)) }
        dirty = true
    }

    // MARK: načítanie a zápis

    private func json(_ o: Any) -> String { String(decoding: (try? JSONSerialization.data(withJSONObject: o)) ?? Data("null".utf8), as: UTF8.self) }
    private func parsed(_ s: String?) -> Any? { s.flatMap { try? JSONSerialization.jsonObject(with: Data($0.utf8)) } }

    /// Časť konceptu s aktuálnym textom a fotkami – tak, ako sa uloží.
    private func section(_ raw: [String: Any], _ text: String, _ photos: [ConceptPhoto]) throws -> [String: Any] {
        var r = raw
        if (RDJS.shared.call("rdBoxText", [json(raw)]) ?? "") != text {
            guard let s = parsed(RDJS.shared.call("rdSetBoxText", [json(raw), text])) as? [String: Any] else { throw rdError("Koncept sa nepodarilo spracovať. \(RDJS.shared.lastError)") }
            r = s
        }
        r["photos"] = photos.map(\.raw)
        return r
    }

    private func take(_ sections: [[String: Any]]) {
        mainRaw = sections.first { ($0["kind"] as? String ?? "").isEmpty } ?? [:]
        waRaw = sections.first { $0["kind"] as? String == "wa" } ?? [:]
        filesRaw = sections.first { $0["kind"] as? String == "files" } ?? [:]
        presRaw = sections.filter { $0["kind"] as? String == "pres" }
        mainText = RDJS.shared.call("rdBoxText", [json(mainRaw)]) ?? ""
        waText = RDJS.shared.call("rdBoxText", [json(waRaw)]) ?? ""
        mainPhotos = ((mainRaw["photos"] as? [[String: Any]]) ?? []).map(ConceptPhoto.init)
        waPhotos = ((waRaw["photos"] as? [[String: Any]]) ?? []).map(ConceptPhoto.init)
        files = (filesRaw["files"] as? [[String: Any]]) ?? []
    }

    private func load() async {
        do {
            guard let f = doc.file else { throw DavError.parse }
            let o = try await DocIO.dict(dav, f.path)
            let list = ((o["concept"] as? [String: Any])?["sections"] as? [[String: Any]]) ?? []
            guard let shaped = parsed(RDJS.shared.call("rdShape", [json(list)])) as? [[String: Any]] else { throw rdError("Koncept sa nepodarilo načítať. \(RDJS.shared.lastError)") }
            take(shaped)
            ncDir = (o["nextcloud"] as? [String: Any])?["dir"] as? String ?? ""
            loaded = true
            if let c = chat { used(); sheet = nil; await addAll([c]) }
        } catch { err = error.localizedDescription }
    }

    @discardableResult private func save() async -> Bool {
        guard loaded else { return false }
        do {
            guard let f = doc.file else { throw DavError.parse }
            var o = try await DocIO.dict(dav, f.path)           // najnovší súbor – prepíše sa iba koncept
            let main = try section(mainRaw, mainText, mainPhotos), wa = try section(waRaw, waText, waPhotos)
            var fil = filesRaw; fil["files"] = files
            var c = (o["concept"] as? [String: Any]) ?? [:]
            c["sections"] = [main, wa, fil] + presRaw; c["m"] = nowMs()
            c["linksAdded"] = true; c["presAdded"] = true
            o["concept"] = c
            var nc = (o["nextcloud"] as? [String: Any]) ?? [:]
            if !ncDir.isEmpty { nc["dir"] = ncDir; o["nextcloud"] = nc }
            else if (nc["dir"] as? String ?? "").isEmpty && !(mainPhotos.isEmpty && waPhotos.isEmpty && files.isEmpty) { nc["dir"] = uploadDir; o["nextcloud"] = nc }
            try await DocIO.save(dav, f.path, o)
            mainRaw = main; waRaw = wa; filesRaw = fil
            dirty = false
            if !working { status = "Koncept je uložený." }
            return true
        } catch { status = "Uloženie zlyhalo: " + error.localizedDescription; return false }
    }

    // MARK: fotky

    /// Fotky z knižnice sa spracujú po jednej (ľubovoľný počet bez preplnenia pamäte).
    private func addPicked(_ items: [PhotosPickerItem]) async {
        var imgs: [() async -> UIImage?] = []
        for it in items { imgs.append({ (try? await it.loadTransferable(type: Data.self)).flatMap { UIImage(data: $0) } }) }
        await place(imgs, target)
    }

    private func addShot(_ image: UIImage) async { await place([{ image }], target) }

    private func place(_ imgs: [() async -> UIImage?], _ t: Target) async {
        working = true
        defer { working = false }
        var sent = 0
        do {
            for (n, load) in imgs.enumerated() {
                status = "Nahrávam fotku \(n + 1) z \(imgs.count)…"
                guard let img = await load() else { continue }
                let photo = try await send(img, t.wa ? "WhatsApp" : "Koncept")
                if t.wa { waPhotos.append(photo) } else { mainPhotos.append(photo) }
                dirty = true; sent += 1
            }
            if await save() { status = sent == imgs.count ? "Fotky sú v cloude (\(sent)) a v koncepte." : "Nahraté fotky: \(sent) z \(imgs.count)." }
        } catch {
            if sent > 0 { await save() }
            status = "Nahrávanie zlyhalo: " + error.localizedDescription
        }
    }

    private func upload(_ name: String, _ data: Data) async throws -> String {
        let dir = uploadDir.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        do { try await dav.mkcol(dir) } catch {          // chýbajú aj nadradené priečinky – vytvoria sa postupne
            var cur = ""
            for seg in dir.split(separator: "/") { cur += (cur.isEmpty ? "" : "/") + String(seg); try? await dav.mkcol(cur) }
        }
        try await dav.upload(dir + "/" + name, data)
        return await dav.link(dir + "/" + name)
    }

    private func stamped(_ base: String, _ ext: String) -> String {
        let safe = String(base.folding(options: .diacriticInsensitive, locale: nil).map { $0.isASCII && ($0.isLetter || $0.isNumber) ? $0 : "_" }.prefix(60))
        let df = DateFormatter(); df.locale = Locale(identifier: "en_US_POSIX"); df.dateFormat = "yyyyMMddHHmmss"
        return "\(safe)_\(df.string(from: Date()))_\(newId("")).\(ext)"
    }

    /// Nahrá fotku do priečinka konceptu v cloude (predvolene PODKLADY); vráti záznam s náhľadom ako na Macu.
    private func send(_ img: UIImage, _ field: String, keep: Bool = false) async throws -> ConceptPhoto {
        guard let jpg = img.jpegData(compressionQuality: 0.9), let small = img.scaled(1400).jpegData(compressionQuality: 0.86) else { throw rdError("Fotku sa nepodarilo spracovať.") }
        var url = ""
        do { url = try await upload(stamped("Koncept_" + field, "jpg"), jpg) }
        catch { if !keep { throw error } }          // `keep`: keď cloud nejde, fotka ostane aspoň v koncepte
        return ConceptPhoto(["id": newId("m"), "kind": "photo", "url": url, "title": "", "thumb": "data:image/jpeg;base64," + small.base64EncodedString()])
    }

    // MARK: priložené súbory

    private func text(of data: Data, _ name: String) -> String {
        let ext = (name as NSString).pathExtension.lowercased()
        if ["txt", "csv", "md", "json", "srt", "vtt"].contains(ext) { return String(String(decoding: data, as: UTF8.self).prefix(100_000)) }
        if ext == "docx", let e = Zip.entries(data).first(where: { $0.name == "document.xml" }), let x = Zip.read(data, e) {
            return String((RDJS.shared.call("rdDocxText", [String(decoding: x, as: UTF8.self)]) ?? "").prefix(100_000))
        }
        return ""
    }

    private func addFiles(_ urls: [URL]) async {
        working = true
        defer { working = false }
        for u in urls {
            let access = u.startAccessingSecurityScopedResource()
            let data = try? Data(contentsOf: u)
            if access { u.stopAccessingSecurityScopedResource() }
            let name = u.lastPathComponent
            guard let d = data else { status = "Súbor \(name) sa nepodarilo prečítať."; continue }
            status = "Pridávam súbor \(name)…"
            let url = (try? await upload(stamped("subor_" + (name as NSString).deletingPathExtension, (name as NSString).pathExtension), d)) ?? ""
            let pdf = (name as NSString).pathExtension.lowercased() == "pdf"
            let keep = (pdf && d.count <= 10 * 1_048_576) || (url.isEmpty && d.count <= 5 * 1_048_576)
            if url.isEmpty && !keep { status = "\(name): súbor sa nenahral do cloudu a na vloženie je priveľký."; continue }
            files.append(["id": newId("f"), "name": name, "type": pdf ? "application/pdf" : "", "size": d.count, "url": url, "text": text(of: d, name), "data": keep ? d.base64EncodedString() : ""])
            dirty = true
        }
        if dirty { await save() }
    }

    /// Súbor z cloudu sa otvorí v prehliadači, vložený sa ponúkne na uloženie / otvorenie.
    private func open(_ f: [String: Any]) {
        if let s = f["url"] as? String, !s.isEmpty, let u = URL(string: s) { UIApplication.shared.open(u); return }
        guard let b = f["data"] as? String, let d = Data(base64Encoded: b) else { status = "Súbor nie je dostupný."; return }
        let u = FileManager.default.temporaryDirectory.appendingPathComponent(f["name"] as? String ?? "subor")
        do { try d.write(to: u, options: .atomic); shared = SharedFile(url: u) } catch { status = error.localizedDescription }
    }

    // MARK: prepisy videí z prezentácie

    private func loadVideos() async {
        var raws: [String] = []
        for p in pres { if let f = p.file, let t = try? await dav.get(f.path) { raws.append(String(decoding: t, as: UTF8.self)) } }
        let list = { (tr: [String: String]) -> [[String: String]] in (parsed(RDJS.shared.call("rdPresVideos", [json(raws), json(tr)])) as? [[String: String]]) ?? [] }
        videos = list(Transcripts.cache)
        let missing = videos.filter { ($0["tr"] ?? "").isEmpty }
        if missing.isEmpty { return }
        let errors = await Transcripts.fill(missing) { _ in }
        videos = list(Transcripts.cache).map { v in
            var v = v
            if (v["tr"] ?? "").isEmpty {
                v["note"] = (v["id"] ?? "").isEmpty ? "prepis sa dá načítať iba z Vimea" : errors.first { $0.hasPrefix((v["name"] ?? "") + ":") } ?? "prepis sa nepodarilo načítať"
            }
            return v
        }
    }

    // MARK: správy z WhatsAppu

    private func addAll(_ list: [WAChat]) async {
        var added = 0, photos = 0, lost = 0, local = 0, missing = 0, hidden = 0
        working = true
        defer { working = false }
        Diag.log("do konceptu: konverzácií \(list.count), správ \(list.map(\.messages.count).reduce(0, +))")
        for c in list {
            var msgs: [[String: Any]] = c.messages.map { m in
                let key = m.key.isEmpty ? m.who + "|" + m.text + "|" + m.media.joined(separator: ",") : m.key
                return ["key": key, "date": Int64((m.date ?? Date()).timeIntervalSince1970 * 1000), "who": m.who, "text": m.text, "imgs": m.media.filter { c.files[$0] != nil }.count, "miss": c.missed.contains(m.key)]
            }
            do {
                let sec = try section(waRaw, waText, waPhotos)
                guard let fresh = parsed(RDJS.shared.call("rdWaFresh", [json(sec), json(msgs)])) as? [Int] else { throw rdError("Správy sa nepodarilo spracovať. \(RDJS.shared.lastError)") }
                for (n, i) in fresh.enumerated() {
                    var got: [[String: Any]] = []
                    for data in c.messages[i].media.compactMap({ c.files[$0] }) {
                        status = "Nahrávam fotky zo správ (\(n + 1) z \(fresh.count))…"
                        guard let img = UIImage(data: data), let photo = try? await send(img, "WhatsApp", keep: true) else { lost += 1; continue }
                        if (photo.raw["url"] as? String ?? "").isEmpty { local += 1 }
                        got.append(photo.raw)
                    }
                    msgs[i]["photos"] = got
                }
                // text sa mohol medzitým zmeniť – pripája sa k aktuálnemu
                let now = try section(waRaw, waText, waPhotos)
                guard let out = parsed(RDJS.shared.call("rdWaAppend", [json(now), json(fresh.map { msgs[$0] }), list.count > 1 ? c.group : ""])) as? [String: Any],
                      let new = out["sec"] as? [String: Any] else { throw rdError("Správy sa nepodarilo vložiť. \(RDJS.shared.lastError)") }
                waRaw = new
                waText = RDJS.shared.call("rdBoxText", [json(new)]) ?? waText
                waPhotos = ((new["photos"] as? [[String: Any]]) ?? []).map(ConceptPhoto.init)
                added += out["added"] as? Int ?? 0; photos += out["photos"] as? Int ?? 0
                missing += c.missing; hidden += c.hidden
                dirty = true
            } catch { status = error.localizedDescription; Diag.log("vloženie zlyhalo: \(error.localizedDescription)"); return }
        }
        let ok = await save()
        Diag.log("vložené správy \(added), fotky \(photos), uloženie \(ok ? "v poriadku" : "zlyhalo: " + status)")
        if ok {
            for c in list where !c.seen.isEmpty || !c.missed.isEmpty { WAWeb.saved(doc.docId, c) }
            status = added == 0 && photos == 0 ? "Vo vybraných konverzáciách nie sú nové správy." : "Z WhatsAppu pridané správy: \(added), fotky: \(photos)."
            if local > 0 { status += " Do cloudu sa nenahralo: \(local) (v koncepte sú)." }
            if lost > 0 { status += " Nepodarilo sa spracovať: \(lost)." }
            if missing > 0 { status += " WhatsApp nestiahol fotky: \(missing) – nabudúce sa skúsia znova." }
            if hidden > 0 { status += " V albumoch ostalo skrytých fotiek: \(hidden) – použite export chatu." }
            waNote = status
        }
    }
}

private struct SharedFile: Identifiable { let id = UUID(); let url: URL }

private struct ShareSheet: UIViewControllerRepresentable {
    let url: URL
    func makeUIViewController(context: Context) -> UIActivityViewController { UIActivityViewController(activityItems: [url], applicationActivities: nil) }
    func updateUIViewController(_ c: UIActivityViewController, context: Context) {}
}

/// Výber správ z WhatsAppu pred vložením.
struct WAPick: View {
    let chat: WAChat
    let done: (WAChat) -> Void
    @Environment(\.dismiss) private var dismiss
    @State private var days: Int
    @State private var on: Set<Int> = []

    init(chat: WAChat, done: @escaping (WAChat) -> Void) {
        self.chat = chat; self.done = done
        _days = State(initialValue: chat.messages.count > 60 ? 7 : 0)
    }

    private var shown: [WAMsg] {
        guard days > 0 else { return chat.messages }
        let from = Calendar.current.startOfDay(for: Date()).addingTimeInterval(-Double(days - 1) * 86400)
        return chat.messages.filter { ($0.date ?? .distantFuture) >= from }
    }

    var body: some View {
        NavigationStack {
            List {
                Section {
                    Picker("Obdobie", selection: $days) { Text("Dnes").tag(1); Text("7 dní").tag(7); Text("30 dní").tag(30); Text("Všetko").tag(0) }.pickerStyle(.segmented)
                    Button(shown.allSatisfy { on.contains($0.id) } ? "Odznačiť všetko" : "Označiť všetko") {
                        if shown.allSatisfy({ on.contains($0.id) }) { on = [] } else { on = Set(shown.map(\.id)) }
                    }
                }
                if shown.isEmpty { Text("V tomto období nie sú žiadne správy.").foregroundColor(.secondary) }
                ForEach(shown) { m in
                    Section {
                        Button { if on.remove(m.id) == nil { on.insert(m.id) } } label: {
                            HStack(alignment: .top, spacing: 10) {
                                Image(systemName: on.contains(m.id) ? "checkmark.circle.fill" : "circle").foregroundColor(on.contains(m.id) ? .rdAcc : .secondary)
                                VStack(alignment: .leading, spacing: 6) {
                                    if !m.who.isEmpty { Text(m.who).font(.footnote.bold()).foregroundColor(.rdAcc) }
                                    ForEach(m.media.compactMap { chat.files[$0] }.prefix(4).map { $0 }, id: \.self) { d in
                                        if let i = UIImage(data: d) { Image(uiImage: i.scaled(600)).resizable().scaledToFit().frame(maxHeight: 160).clipShape(RoundedRectangle(cornerRadius: 8)) }
                                    }
                                    if !m.text.isEmpty { Text(m.text).font(.body).foregroundColor(.primary).lineLimit(20) }
                                    if m.media.contains(where: { chat.files[$0] == nil }) { Label("Príloha sa neprenesie", systemImage: "paperclip").font(.caption).foregroundColor(.secondary) }
                                    if let d = m.date { Text(d.formatted(date: .numeric, time: .shortened)).font(.caption2).foregroundColor(.secondary) }
                                }
                            }
                        }
                    }
                }
            }
            .navigationTitle("Správy")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Zrušiť") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Vložiť (\(shown.filter { on.contains($0.id) }.count))") {
                        var c = chat; c.messages = shown.filter { on.contains($0.id) }
                        dismiss(); done(c)
                    }.disabled(!shown.contains { on.contains($0.id) })
                }
            }
            .onAppear { if chat.messages.count <= 60 { on = Set(chat.messages.map(\.id)) } }
        }
    }
}

/// Fotoaparát.
struct CameraShot: UIViewControllerRepresentable {
    let done: (UIImage?) -> Void
    func makeUIViewController(context: Context) -> UIImagePickerController {
        let c = UIImagePickerController(); c.sourceType = .camera; c.delegate = context.coordinator
        return c
    }
    func updateUIViewController(_ c: UIImagePickerController, context: Context) {}
    func makeCoordinator() -> Coordinator { Coordinator(done: done) }
    final class Coordinator: NSObject, UIImagePickerControllerDelegate, UINavigationControllerDelegate {
        let done: (UIImage?) -> Void
        init(done: @escaping (UIImage?) -> Void) { self.done = done }
        func imagePickerController(_ p: UIImagePickerController, didFinishPickingMediaWithInfo i: [UIImagePickerController.InfoKey: Any]) { done(i[.originalImage] as? UIImage) }
        func imagePickerControllerDidCancel(_ p: UIImagePickerController) { done(nil) }
    }
}

extension UIImage {
    /// Zmenší na najviac `max` bodov dlhšej strany (a narovná otočenie).
    func scaled(_ max: CGFloat) -> UIImage {
        let k = Swift.min(1, max / Swift.max(size.width * scale, size.height * scale, 1))
        let s = CGSize(width: (size.width * scale * k).rounded(), height: (size.height * scale * k).rounded())
        let f = UIGraphicsImageRendererFormat(); f.scale = 1; f.opaque = true
        return UIGraphicsImageRenderer(size: s, format: f).image { _ in draw(in: CGRect(origin: .zero, size: s)) }
    }
}

struct WAMessage: Identifiable {
    let id = UUID()
    let text: String
}

/// Text späť do skupiny: systémové zdieľanie → WhatsApp → výber skupiny → Odoslať (appka sama nič neposiela).
struct WASend: View {
    @State var text: String
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            Form {
                Section(footer: Text("Ťuknite na Poslať, vyberte WhatsApp a potom skupinu.")) {
                    TextEditor(text: $text).frame(minHeight: 200)
                }
                Section {
                    ShareLink(item: text) { Label("Poslať", systemImage: "paperplane") }.disabled(text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                }
            }
            .navigationTitle("Správa do skupiny")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Zavrieť") { dismiss() } } }
        }
    }
}
