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
            let secs: [[String: Any]] = ["Obsahový koncept", "Prestavba", "Nápady na scény"].map { ["id": newId("k"), "title": $0, "items": [Any](), "photos": [Any]()] }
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

/// Blok = fotky a text, ktorý k nim patrí. Do súboru ide ako obyčajné odrážky a fotky poľa (Mac ich pozná);
/// spolupatričnosť nesie začiatok `id` („b<čas>x…“), ktorý Mac ani TC Logger pri ukladaní nemenia.
struct ConceptBlock: Identifiable {
    var id: String
    var text = ""
    var who = ""                 // autor správy z WhatsAppu (do zadania pre AI nejde)
    var photos: [ConceptPhoto] = []
    var newTime: Int64?          // ručne prepísaný dátum (do id sa zapíše pri uložení)

    var time: Int64 { Int64(id.dropFirst().prefix(13)) ?? 0 }
    var date: Date? { let t = newTime ?? time; return t > 0 ? Date(timeIntervalSince1970: Double(t) / 1000) : nil }
    var savedID: String { newTime.map { "b" + String(format: "%013lld", max(0, $0)) + String(id.dropFirst(14)) } ?? id }

    static func new(_ ms: Int64) -> String { "b" + String(format: "%013lld", ms) + "x" + String(UUID().uuidString.prefix(6)).lowercased() }
    /// Rovnaká správa z WhatsAppu dostane vždy rovnaké id (FNV-1a).
    static func stableID(_ ms: Int64, message: String) -> String {
        var h: UInt64 = 14695981039346656037
        for b in message.utf8 { h = (h ^ UInt64(b)) &* 1099511628211 }
        return "b" + String(format: "%013lld", ms) + "xw" + String(h, radix: 36)
    }
    static func key(_ id: String) -> String? {
        guard let r = id.range(of: #"^b\d{13}x[0-9a-z]+(?=\.)"#, options: .regularExpression) else { return nil }
        return String(id[r])
    }

    /// Odrážky a fotky poľa → bloky. V poli WhatsApp je staršia odrážka bez bloku samostatná správa.
    static func read(_ s: [String: Any], whatsapp: Bool) -> [ConceptBlock] {
        var out: [ConceptBlock] = []
        func at(_ key: String) -> Int {
            if let i = out.firstIndex(where: { $0.id == key }) { return i }
            out.append(ConceptBlock(id: key))
            return out.count - 1
        }
        var last: String?
        var legacy: String?
        for it in (s["items"] as? [[String: Any]]) ?? [] {
            let line = String(repeating: "  ", count: max(0, min(3, it["lvl"] as? Int ?? 0))) + plain(it["text"] as? String ?? "")
            if line.trimmingCharacters(in: .whitespaces).isEmpty { continue }
            var key = ConceptBlock.key(it["id"] as? String ?? "")
            if key == nil && !whatsapp {          // riadok dopísaný na Macu patrí k bloku nad ním
                if last == nil { legacy = legacy ?? new(0) }
                key = last ?? legacy
            }
            let k = key ?? new(0)
            let i = at(k)
            out[i].text += (out[i].text.isEmpty ? "" : "\n") + line
            if let w = it["who"] as? String { out[i].who = w }
            last = k
        }
        for p in (s["photos"] as? [[String: Any]]) ?? [] {
            var key = ConceptBlock.key(p["id"] as? String ?? "")
            if key == nil { legacy = legacy ?? new(0); key = legacy }
            let i = at(key ?? new(0))
            out[i].photos.append(ConceptPhoto(p))
            if out[i].who.isEmpty, let w = p["who"] as? String { out[i].who = w }
        }
        return sorted(out)
    }

    /// Od najstaršieho; bloky s rovnakým časom ostávajú v poradí, v akom vznikli.
    static func sorted(_ b: [ConceptBlock]) -> [ConceptBlock] {
        b.enumerated().sorted { ($0.element.time, $0.offset) < ($1.element.time, $1.offset) }.map(\.element)
    }

    static func write(_ blocks: [ConceptBlock]) -> (items: [[String: Any]], photos: [[String: Any]]) {
        var items: [[String: Any]] = [], photos: [[String: Any]] = []
        for b in sorted(blocks) {
            var n = 0
            for line in b.text.components(separatedBy: "\n") {
                var t = line.trimmingCharacters(in: .whitespaces)
                if t.isEmpty { continue }
                var lead = 0
                for ch in line { if ch == " " { lead += 1 } else if ch == "\t" { lead += 2 } else { break } }
                if t.hasPrefix("- ") || t.hasPrefix("• ") { t = String(t.dropFirst(2)) }
                var it: [String: Any] = ["id": "\(b.savedID).i\(n)", "text": t, "lvl": min(3, lead / 2)]
                if !b.who.isEmpty { it["who"] = b.who }
                items.append(it); n += 1
            }
            for (i, p) in b.photos.enumerated() {
                var r = p.raw; r["id"] = "\(b.savedID).m\(i)"
                if b.who.isEmpty { r["who"] = nil } else { r["who"] = b.who }
                photos.append(r)
            }
        }
        return (items, photos)
    }
}

struct ConceptField: Identifiable {
    var id: String
    var title: String
    var kind: String
    var blocks: [ConceptBlock]
    var changed = false          // nezmenené pole ostane v súbore presne tak, ako bolo
    var raw: [String: Any]
    var isWhatsApp: Bool { title.lowercased().contains("whatsapp") }
}

private struct Target { var field: String; var block: String? }

struct ConceptView: View {
    @State private var message: WAMessage?
    @State private var newLinks: [String] = []
    let dav: Dav
    let doc: DocInfo
    var chat: WAChat? = nil
    var used: () -> Void = {}
    @EnvironmentObject var lib: LibStore
    @AppStorage("concept.newestFirst") private var newestFirst = false
    @State private var fields: [ConceptField] = []
    @State private var loaded = false
    @State private var dirty = false
    @State private var status = ""
    @State private var working = false
    @State private var err = ""
    @State private var target = Target(field: "", block: nil)          // kam idú fotky (bez bloku = každá fotka nový blok)
    @State private var library = false
    @State private var camera = false
    @State private var picks: [PhotosPickerItem] = []
    @State private var sheet: WAChat?
    @State private var file = false
    @State private var ai = false
    @State private var ncDir = ""
    @State private var folder = false
    @State private var jump = ""              // pole, na ktoré sa má zoznam posunúť
    @State private var waNote = ""            // výsledok načítania, ukáže sa priamo pri správach
    private var uploadDir: String { ncDir.isEmpty ? "/" + doc.folder.path + "/PODKLADY" : ncDir }

    private var pres: [DocInfo] { lib.docs("pres").filter { !doc.docId.isEmpty && $0.link == doc.docId } }

    var body: some View {
        Group {
            if !err.isEmpty { Text(err).foregroundColor(.red).padding() }
            else if !loaded { ProgressView("Načítavam…") }
            else { list }
        }
        .navigationTitle(doc.title)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .navigationBarTrailing) {
                Menu {
                    Picker("Poradie textov", selection: $newestFirst) {
                        Text("Najstaršie prvé").tag(false)
                        Text("Najnovšie prvé").tag(true)
                    }
                } label: { Image(systemName: "arrow.up.arrow.down") }.accessibilityLabel("Poradie textov")
            }
            ToolbarItem(placement: .navigationBarTrailing) { Button("Uložiť") { Task { await save() } }.disabled(!dirty || working) }
        }
        .task { if !loaded { await load() } }
        .onDisappear { if dirty { Task { await save() } } }
        .navigationDestination(isPresented: $ai) { AIGenView(dav: dav, doc: doc) }
        .photosPicker(isPresented: $library, selection: $picks, maxSelectionCount: nil, selectionBehavior: .ordered, matching: .images)
        .onChange(of: picks) { p in if !p.isEmpty { picks = []; Task { await addPicked(p) } } }
        .fullScreenCover(isPresented: $camera) { CameraShot { img in camera = false; if let i = img { Task { await addShot(i) } } }.ignoresSafeArea() }
        .fileImporter(isPresented: $file, allowedContentTypes: [.zip, .plainText]) { r in
            do { sheet = try WhatsApp.open(try r.get()) } catch { status = error.localizedDescription }
        }
        .sheet(item: $sheet) { c in WAPick(chat: c) { picked in Task { await add(picked) } } }
        .sheet(item: $message) { m in WASend(text: m.text) }
        .sheet(isPresented: $folder) { CloudFolderPicker(dav: dav, start: uploadDir) { p in ncDir = p; dirty = true; Task { await save() } } }
    }

    private var list: some View {
        ScrollViewReader { at in
            rows.onChange(of: jump) { j in
                if j.isEmpty { return }
                jump = ""
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { withAnimation { at.scrollTo(j, anchor: .top) } }
            }
        }
    }

    private var rows: some View {
        GlassList {
            if !status.isEmpty {
                Section { HStack(spacing: 10) { if working { ProgressView() }; Text(status).font(.footnote) } }
            }
            Section(header: Text("Priečinok v cloude"), footer: Text("Sem sa nahrávajú všetky fotky a súbory konceptu.")) {
                Text(uploadDir).font(.footnote)
                Button { folder = true } label: { Label("Zmeniť priečinok", systemImage: "folder") }.disabled(working)
            }
            Section(header: Text("Z WhatsAppu"), footer: Text("Vo WhatsAppe označte správy a dajte Kopírovať, alebo „Exportovať chat“ a pošlite ho do Rundownu. Potom si vyberiete, ktoré správy vložiť.")) {
                Button {
                    guard let s = UIPasteboard.general.string, !s.isEmpty else { status = "Schránka je prázdna."; return }
                    sheet = WhatsApp.pasted(s)
                } label: { Label("Vložiť skopírované správy", systemImage: "doc.on.clipboard") }
                Button { file = true } label: { Label("Otvoriť export chatu", systemImage: "square.and.arrow.down") }
                Button { message = WAMessage(text: "") } label: { Label("Napísať do skupiny", systemImage: "paperplane") }
                WAWebRows(doc: doc.docId) { list in Task { await addAll(list) } }
            }
            ForEach(fields.filter { $0.kind.isEmpty }) { f in
                if f.isWhatsApp {          // jedna konverzácia = jedno súvislé okno
                    Section {
                        TextField("Názov poľa", text: title(f.id)).font(.title3.bold()).id("f-" + f.id)
                        if !waNote.isEmpty { Text(waNote).font(.footnote).foregroundColor(.secondary) }
                        if newestFirst { addRow(f.id) }
                        ForEach(ordered(f.blocks)) { b in
                            VStack(alignment: .leading, spacing: 8) { block(f.id, b) }
                        }
                        if !newestFirst { addRow(f.id) }
                    }
                } else {
                    Section {
                        TextField("Názov poľa", text: title(f.id)).font(.title3.bold()).id("f-" + f.id)
                        if newestFirst { addRow(f.id) }
                    }
                    ForEach(ordered(f.blocks)) { b in
                        Section { block(f.id, b) }
                    }
                    if !newestFirst { Section { addRow(f.id) } }
                }
            }
            Section {
                Button { fields.append(ConceptField(id: newId("k"), title: "", kind: "", blocks: [], changed: true, raw: [:])); dirty = true } label: { Label("Pridať pole", systemImage: "plus.rectangle") }
            }
            Section("Prezentácia") {
                ForEach(pres) { p in
                    NavigationLink { DocView(dav: dav, path: p.file?.path ?? "", title: p.title, kind: "pres", edit: true) } label: { Label(p.title, systemImage: "rectangle.on.rectangle") }
                }
                NavigationLink { LinkView(doc: doc) } label: { Label(pres.isEmpty ? "Spárovať prezentáciu" : "Zmeniť spárovanie", systemImage: "link") }
            }
            Section(header: Text("Scenár"), footer: Text("Koncept je uložený ako scenár v knižnici – na Macu ho otvoríte a dopracujete.")) {
                Button { Task { if await save() { ai = true } } } label: { Label("Vytvoriť scenár cez Claude", systemImage: "sparkles") }.disabled(working)
                NavigationLink { DocView(dav: dav, path: doc.file?.path ?? "", title: doc.title, kind: "scen", edit: true) } label: { Label("Otvoriť scenár", systemImage: "film") }
            }
        }
        .scrollDismissesKeyboard(.interactively)
    }

    private func ordered(_ b: [ConceptBlock]) -> [ConceptBlock] {
        let s = ConceptBlock.sorted(b)
        return newestFirst ? Array(s.reversed()) : s
    }

    /// Pridanie do poľa: fotka (každá so svojím textom), odfotenie, samotný text.
    private func addRow(_ field: String) -> some View {
        HStack(spacing: 18) {
            Button { target = Target(field: field, block: nil); library = true } label: { Label("Fotky", systemImage: "photo.on.rectangle") }
            if UIImagePickerController.isSourceTypeAvailable(.camera) { Button { target = Target(field: field, block: nil); camera = true } label: { Label("Odfotiť", systemImage: "camera") } }
            Button { change(field) { $0.blocks.append(ConceptBlock(id: ConceptBlock.new(nowMs()))) } } label: { Label("Text", systemImage: "text.badge.plus") }
            Spacer(minLength: 0)
            Button(role: .destructive) { fields.removeAll { $0.id == field }; dirty = true } label: { Image(systemName: "trash") }.accessibilityLabel("Odstrániť pole")
        }
        .buttonStyle(.borderless).disabled(working)
    }

    @ViewBuilder private func block(_ field: String, _ b: ConceptBlock) -> some View {
        HStack(spacing: 16) {
            VStack(alignment: .leading, spacing: 2) {
                TextField("Meno", text: who(field, b.id)).font(.footnote.bold()).foregroundColor(.rdAcc)
                if b.date != nil { DatePicker("Dátum", selection: when(field, b.id), displayedComponents: [.date, .hourAndMinute]).labelsHidden().controlSize(.small) }
            }
            Spacer(minLength: 0)
            if !b.text.isEmpty { Button { message = WAMessage(text: b.text) } label: { Image(systemName: "paperplane") }.accessibilityLabel("Poslať tento text do WhatsAppu") }
            Button { target = Target(field: field, block: b.id); library = true } label: { Image(systemName: "photo.badge.plus") }.accessibilityLabel("Pridať fotku k tomuto textu")
            Button(role: .destructive) { change(field) { $0.blocks.removeAll { $0.id == b.id } } } label: { Image(systemName: "minus.circle") }.accessibilityLabel("Odstrániť blok")
        }
        .buttonStyle(.borderless).disabled(working)
        ForEach(b.photos) { p in
            ZStack(alignment: .topTrailing) {
                if let i = p.image { Image(uiImage: i).resizable().scaledToFit().frame(maxWidth: .infinity, maxHeight: 260).clipShape(RoundedRectangle(cornerRadius: 10)) }
                else { Label("Fotka v cloude", systemImage: "photo").frame(maxWidth: .infinity, minHeight: 80) }
                Button { change(field) { f in if let i = f.blocks.firstIndex(where: { $0.id == b.id }) { f.blocks[i].photos.removeAll { $0.id == p.id } } } } label: {
                    Image(systemName: "xmark.circle.fill").font(.title3).foregroundStyle(.white, .black.opacity(0.6))
                }
                .buttonStyle(.borderless).padding(6).accessibilityLabel("Odobrať fotku")
            }
        }
        TextField(b.photos.isEmpty ? "Text" : "Text k fotke", text: text(field, b.id), axis: .vertical).lineLimit(1...40)
    }

    private func change(_ field: String, _ edit: (inout ConceptField) -> Void) {
        guard let i = fields.firstIndex(where: { $0.id == field }) else { return }
        edit(&fields[i]); fields[i].changed = true; dirty = true
    }

    private func title(_ field: String) -> Binding<String> {
        Binding(get: { fields.first { $0.id == field }?.title ?? "" }, set: { v in
            if fields.first(where: { $0.id == field })?.title != v { change(field) { $0.title = v } }
        })
    }

    private func text(_ field: String, _ block: String) -> Binding<String> {
        Binding(get: { fields.first { $0.id == field }?.blocks.first { $0.id == block }?.text ?? "" }, set: { v in
            guard let old = fields.first(where: { $0.id == field })?.blocks.first(where: { $0.id == block })?.text, old != v else { return }
            change(field) { f in if let i = f.blocks.firstIndex(where: { $0.id == block }) { f.blocks[i].text = v } }
        })
    }

    private func who(_ field: String, _ block: String) -> Binding<String> {
        Binding(get: { fields.first { $0.id == field }?.blocks.first { $0.id == block }?.who ?? "" }, set: { v in
            guard let old = fields.first(where: { $0.id == field })?.blocks.first(where: { $0.id == block })?.who, old != v else { return }
            change(field) { f in if let i = f.blocks.firstIndex(where: { $0.id == block }) { f.blocks[i].who = v } }
        })
    }

    private func when(_ field: String, _ block: String) -> Binding<Date> {
        Binding(get: { fields.first { $0.id == field }?.blocks.first { $0.id == block }?.date ?? Date() }, set: { v in
            change(field) { f in if let i = f.blocks.firstIndex(where: { $0.id == block }) { f.blocks[i].newTime = Int64(v.timeIntervalSince1970 * 1000) } }
        })
    }

    // MARK: načítanie a zápis

    private func load() async {
        do {
            guard let f = doc.file else { throw DavError.parse }
            let o = try await DocIO.dict(dav, f.path)
            let list = ((o["concept"] as? [String: Any])?["sections"] as? [[String: Any]]) ?? []
            fields = list.map { s -> ConceptField in
                var x = ConceptField(id: s["id"] as? String ?? newId("k"), title: s["title"] as? String ?? "", kind: s["kind"] as? String ?? "", blocks: [], raw: s)
                if x.kind.isEmpty { x.blocks = ConceptBlock.read(s, whatsapp: x.isWhatsApp) }
                return x
            }
            if !fields.contains(where: { $0.kind.isEmpty }) { fields.insert(ConceptField(id: newId("k"), title: "Obsahový koncept", kind: "", blocks: [], changed: true, raw: [:]), at: 0) }
            ncDir = (o["nextcloud"] as? [String: Any])?["dir"] as? String ?? ""
            loaded = true
            if let c = chat { used(); sheet = nil; await add(c) }
        } catch { err = error.localizedDescription }
    }

    @discardableResult private func save() async -> Bool {
        guard loaded else { return false }
        do {
            guard let f = doc.file else { throw DavError.parse }
            var o = try await DocIO.dict(dav, f.path)           // najnovší súbor – prepíše sa iba koncept
            var sections = fields.map { s -> [String: Any] in
                var n = s.raw
                if !s.kind.isEmpty || !s.changed { return n }
                let w = ConceptBlock.write(s.blocks)
                n["id"] = s.id; n["title"] = s.title; n["items"] = w.items; n["photos"] = w.photos
                return n
            }
            if !newLinks.isEmpty {          // odkazy zo správ aj do poľa ODKAZY
                var i = sections.firstIndex { $0["kind"] as? String == "links" }
                if i == nil {
                    let sec: [String: Any] = ["id": newId("k"), "title": "ODKAZY", "kind": "links", "items": [Any](), "photos": [Any](), "urls": [Any]()]
                    sections.append(sec); fields.append(ConceptField(id: sec["id"] as? String ?? "", title: "ODKAZY", kind: "links", blocks: [], raw: sec)); i = sections.count - 1
                }
                if let i = i {
                    var urls = (sections[i]["urls"] as? [[String: Any]]) ?? []
                    for u in newLinks where !urls.contains(where: { $0["url"] as? String == u }) { urls.append(["id": newId("u"), "title": "", "url": u]) }
                    sections[i]["urls"] = urls; fields[i].raw = sections[i]
                }
                newLinks = []
            }
            var c = (o["concept"] as? [String: Any]) ?? [:]
            c["sections"] = sections; c["m"] = nowMs()
            o["concept"] = c
            var nc = (o["nextcloud"] as? [String: Any]) ?? [:]
            if !ncDir.isEmpty { nc["dir"] = ncDir; o["nextcloud"] = nc }
            else if (nc["dir"] as? String ?? "").isEmpty && fields.contains(where: { $0.blocks.contains { !$0.photos.isEmpty } }) { nc["dir"] = uploadDir; o["nextcloud"] = nc }
            try await DocIO.save(dav, f.path, o)
            for i in fields.indices where fields[i].kind.isEmpty { fields[i].raw = sections[i] }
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
            let time = nowMs()
            for (n, load) in imgs.enumerated() {
                status = "Nahrávam fotku \(n + 1) z \(imgs.count)…"
                guard let img = await load() else { continue }
                let photo = try await send(img, fields.first { $0.id == t.field }?.title ?? "")
                change(t.field) { f in
                    if let b = t.block, let i = f.blocks.firstIndex(where: { $0.id == b }) { f.blocks[i].photos.append(photo) }
                    else { f.blocks.append(ConceptBlock(id: ConceptBlock.new(time), photos: [photo])) }
                }
                sent += 1
            }
            if await save() { status = sent == imgs.count ? "Fotky sú v cloude (\(sent)) a v koncepte." : "Nahraté fotky: \(sent) z \(imgs.count)." }
        } catch {
            if sent > 0 { await save() }
            status = "Nahrávanie zlyhalo: " + error.localizedDescription
        }
    }

    /// Nahrá fotku do priečinka konceptu v cloude (predvolene PODKLADY); vráti záznam s náhľadom ako na Macu.
    private func send(_ img: UIImage, _ field: String, keep: Bool = false) async throws -> ConceptPhoto {
        let dir = uploadDir.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        guard let jpg = img.jpegData(compressionQuality: 0.9), let small = img.scaled(1400).jpegData(compressionQuality: 0.86) else { throw rdError("Fotku sa nepodarilo spracovať.") }
        do { try await dav.mkcol(dir) } catch {          // chýbajú aj nadradené priečinky – vytvoria sa postupne
            var cur = ""
            for seg in dir.split(separator: "/") { cur += (cur.isEmpty ? "" : "/") + String(seg); try? await dav.mkcol(cur) }
        }
        let base = String(("Koncept_" + field).folding(options: .diacriticInsensitive, locale: nil).map { $0.isASCII && ($0.isLetter || $0.isNumber) ? $0 : "_" }.prefix(60))
        let df = DateFormatter(); df.locale = Locale(identifier: "en_US_POSIX"); df.dateFormat = "yyyyMMddHHmmss"
        let name = "\(base)_\(df.string(from: Date()))_\(newId("")).jpg"
        var url = ""
        do { try await dav.upload(dir + "/" + name, jpg); url = await dav.link(dir + "/" + name) }
        catch { if !keep { throw error } }          // `keep`: keď cloud nejde, fotka ostane aspoň v koncepte
        return ConceptPhoto(["id": newId("m"), "kind": "photo", "url": url, "title": "", "thumb": "data:image/jpeg;base64," + small.base64EncodedString()])
    }

    // MARK: správy z WhatsAppu

    /// Každá správa je samostatný blok: čas, autor, fotky a text. Už vložená správa sa nezdvojí, iba sa jej doplnia chýbajúce fotky.
    private func links(_ text: String) -> [String] {
        guard let re = try? NSRegularExpression(pattern: #"https?://[^\s<>"]+"#) else { return [] }
        let ns = text as NSString
        return re.matches(in: text, range: NSRange(location: 0, length: ns.length)).map { ns.substring(with: $0.range) }
    }

    private func addAll(_ list: [WAChat]) async {
        var notes: [String] = []
        for c in list.reversed() {          // nové polia idú hore – od konca, nech ostane poradie výberu
            await add(c, many: list.count > 1)
            notes.insert((list.count > 1 && !c.group.isEmpty ? c.group + ": " : "") + status, at: 0)
        }
        if list.count > 1 { waNote = notes.joined(separator: "\n"); status = waNote }
    }

    /// Jedna konverzácia → pole „WhatsApp“, viac konverzácií → „WhatsApp – názov“ (ako na Macu).
    private func add(_ c: WAChat, many: Bool = false) async {
        let title = c.group.isEmpty ? "WhatsApp" : String("WhatsApp – \(c.group)".prefix(120))
        let was = fields.filter { $0.kind.isEmpty && $0.isWhatsApp }
        let field: String
        if let f = was.first(where: { $0.title == title }) ?? (many ? nil : was.first(where: { $0.title == "WhatsApp" })) { field = f.id }
        else { field = newId("k"); fields.insert(ConceptField(id: field, title: many || !was.isEmpty ? title : "WhatsApp", kind: "", blocks: [], changed: true, raw: [:]), at: 0) }
        working = true
        defer { working = false }
        var time = nowMs(), lost = 0, local = 0, added = 0, photos = 0
        for (n, m) in c.messages.enumerated() {
            if let d = m.date { time = Int64(d.timeIntervalSince1970 * 1000) }
            let id = ConceptBlock.stableID(time, message: m.key.isEmpty ? m.who + "|" + m.text + "|" + m.media.joined(separator: ",") : m.key)
            // tá istá správa (aj keby sa čas určil inak) – v ktoromkoľvek poli WhatsApp
            let at = fields.first { f in f.kind.isEmpty && f.isWhatsApp && f.blocks.contains { $0.id.dropFirst(14) == id.dropFirst(14) } }?.id ?? field
            let old = fields.first { $0.id == at }?.blocks.first { $0.id.dropFirst(14) == id.dropFirst(14) }
            if let old = old, !old.photos.isEmpty { continue }
            var got: [ConceptPhoto] = []
            for data in m.media.compactMap({ c.files[$0] }) {
                status = "Nahrávam fotky zo správ (\(n + 1) z \(c.messages.count))…"
                guard let img = UIImage(data: data) else { lost += 1; continue }
                guard let photo = try? await send(img, "WhatsApp", keep: true) else { lost += 1; continue }
                if (photo.raw["url"] as? String ?? "").isEmpty { local += 1 }
                got.append(photo)
            }
            photos += got.count
            if old != nil {
                if !got.isEmpty, let same = old?.id { change(at) { f in if let i = f.blocks.firstIndex(where: { $0.id == same }) { f.blocks[i].photos = got } } }
                continue
            }
            let b = ConceptBlock(id: id, text: m.text, who: m.who, photos: got)
            if b.text.isEmpty && b.photos.isEmpty { continue }
            // riadok zo staršej verzie („Meno: text“) nahradí nový blok
            let line = (m.who.isEmpty ? "" : m.who + ": ") + m.text.replacingOccurrences(of: "\n", with: " ")
            change(field) { f in f.blocks.removeAll { $0.time == 0 && $0.photos.isEmpty && !m.text.isEmpty && $0.text == line }; f.blocks.append(b) }
            added += 1
            newLinks += links(m.text)
        }
        if await save() {
            if !c.seen.isEmpty || !c.missed.isEmpty { WAWeb.saved(doc.docId, c) }
            status = "Z WhatsAppu pridané správy: \(added), fotky: \(photos)."
            if local > 0 { status += " Do cloudu sa nenahralo: \(local) (v koncepte sú)." }
            if lost > 0 { status += " Nepodarilo sa spracovať: \(lost)." }
            if c.missing > 0 { status += " WhatsApp nestiahol fotky: \(c.missing) – nabudúce sa skúsia znova." }
            if c.hidden > 0 { status += " V albumoch ostalo skrytých fotiek: \(c.hidden) – použite export chatu." }
            waNote = status
            jump = "f-" + field
        }
    }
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
