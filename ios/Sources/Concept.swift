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
            try await lib.dav.mkcol(folder)
            try await lib.dav.put(folder + "/" + n + ".rundown", try JSONSerialization.data(withJSONObject: o))
            await lib.reload(force: false)
            if let d = lib.docs.first(where: { $0.folder.path == folder }) {
                WAWeb.bind(d.docId, form.group)
                if let p = lib.docs.first(where: { $0.id == form.pres }) { await lib.setLink(p, to: d) }
                open(d)
            }
        } catch { inbox.error = error.localizedDescription }
    }
}

struct NewConceptForm { var title = "", season = "", episode = "", pres = "", group = "" }

/// Hlavička nového konceptu: knižnica, názov, séria a diel, prezentácia, WhatsApp skupina.
struct NewConcept: View {
    let done: (NewConceptForm) -> Void
    @EnvironmentObject var lib: LibStore
    @Environment(\.dismiss) private var dismiss
    @State private var f = NewConceptForm()

    var body: some View {
        NavigationStack {
            GlassForm {
                Section("Knižnica") {
                    Picker("Knižnica", selection: Binding(get: { lib.lib?.path ?? "" }, set: { p in f.pres = ""; if let l = lib.libs.first(where: { $0.path == p }) { Task { await lib.select(l) } } })) {
                        ForEach(lib.libs) { Text($0.name).tag($0.path) }
                    }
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
                Section(header: Text("WhatsApp (skúška)"), footer: Text("Presný názov skupiny, ako ho vidíte vo WhatsAppe.")) {
                    TextField("Názov skupiny", text: $f.group).autocorrectionDisabled()
                }
            }
            .navigationTitle("Nový koncept")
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
    let id: String
    var image: UIImage?
    var raw: [String: Any]
    init(_ raw: [String: Any]) {
        self.raw = raw
        id = raw["id"] as? String ?? UUID().uuidString
        if let t = raw["thumb"] as? String, let c = t.firstIndex(of: ","), let d = Data(base64Encoded: String(t[t.index(after: c)...])) { image = UIImage(data: d)?.scaled(240) }
    }
}

struct ConceptField: Identifiable {
    var id: String
    var title: String
    var text: String
    var saved: String          // text pri načítaní – nezmenené odrážky ostanú presne tak, ako ich napísal Mac
    var kind: String
    var photos: [ConceptPhoto]
    var raw: [String: Any]
}

struct ConceptView: View {
    let dav: Dav
    let doc: DocInfo
    var chat: WAChat? = nil
    var used: () -> Void = {}
    @EnvironmentObject var lib: LibStore
    @State private var fields: [ConceptField] = []
    @State private var loaded = false
    @State private var dirty = false
    @State private var status = ""
    @State private var working = false
    @State private var err = ""
    @State private var target = ""               // pole, do ktorého idú fotky
    @State private var library = false
    @State private var camera = false
    @State private var picks: [PhotosPickerItem] = []
    @State private var sheet: WAChat?
    @State private var file = false
    @State private var ai = false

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
            ToolbarItem(placement: .navigationBarTrailing) { Button("Uložiť") { Task { await save() } }.disabled(!dirty || working) }
        }
        .task { if !loaded { await load() } }
        .onDisappear { if dirty { Task { await save() } } }
        .navigationDestination(isPresented: $ai) { AIGenView(dav: dav, doc: doc) }
        .photosPicker(isPresented: $library, selection: $picks, maxSelectionCount: 20, matching: .images)
        .onChange(of: picks) { p in if !p.isEmpty { picks = []; Task { await addPicked(p) } } }
        .fullScreenCover(isPresented: $camera) { CameraShot { img in camera = false; if let i = img { Task { await upload([i]) } } }.ignoresSafeArea() }
        .fileImporter(isPresented: $file, allowedContentTypes: [.zip, .plainText]) { r in
            do { sheet = try WhatsApp.open(try r.get()) } catch { status = error.localizedDescription }
        }
        .sheet(item: $sheet) { c in WAPick(chat: c) { picked in Task { await add(picked) } } }
    }

    private var list: some View {
        GlassList {
            if !status.isEmpty {
                Section { HStack(spacing: 10) { if working { ProgressView() }; Text(status).font(.footnote) } }
            }
            Section(header: Text("Z WhatsAppu"), footer: Text("Vo WhatsAppe označte správy a dajte Kopírovať, alebo „Exportovať chat“ a pošlite ho do Rundownu. Potom si vyberiete, ktoré správy vložiť.")) {
                Button {
                    guard let s = UIPasteboard.general.string, !s.isEmpty else { status = "Schránka je prázdna."; return }
                    sheet = WhatsApp.pasted(s)
                } label: { Label("Vložiť skopírované správy", systemImage: "doc.on.clipboard") }
                Button { file = true } label: { Label("Otvoriť export chatu", systemImage: "square.and.arrow.down") }
                WAWebRows(doc: doc.docId) { c in Task { await add(c) } }
            }
            ForEach($fields) { $f in
                if f.kind.isEmpty { field($f) }
            }
            Section {
                Button { fields.append(ConceptField(id: newId("k"), title: "", text: "", saved: "", kind: "", photos: [], raw: [:])); dirty = true } label: { Label("Pridať pole", systemImage: "plus") }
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
    }

    private func field(_ f: Binding<ConceptField>) -> some View {
        let v = f.wrappedValue
        return Section {
            TextField("Názov poľa", text: f.title).font(.headline).onChange(of: v.title) { _ in dirty = true }
            TextEditor(text: f.text).frame(minHeight: 110).onChange(of: v.text) { t in if t != v.saved { dirty = true } }
            if !v.photos.isEmpty {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(v.photos) { p in
                            ZStack(alignment: .topTrailing) {
                                if let i = p.image { Image(uiImage: i).resizable().scaledToFill().frame(width: 96, height: 72).clipShape(RoundedRectangle(cornerRadius: 8)) }
                                else { Image(systemName: "photo").frame(width: 96, height: 72).background(Color(UIColor.tertiarySystemFill)).clipShape(RoundedRectangle(cornerRadius: 8)) }
                                Button { f.wrappedValue.photos.removeAll { $0.id == p.id }; dirty = true } label: { Image(systemName: "xmark.circle.fill").foregroundStyle(.white, .black.opacity(0.6)) }
                                    .buttonStyle(.borderless).padding(2).accessibilityLabel("Odobrať fotku")
                            }
                        }
                    }
                }
            }
            HStack(spacing: 18) {
                Button { target = v.id; library = true } label: { Label("Fotky", systemImage: "photo.on.rectangle") }
                if UIImagePickerController.isSourceTypeAvailable(.camera) { Button { target = v.id; camera = true } label: { Label("Odfotiť", systemImage: "camera") } }
                Spacer(minLength: 0)
                Button(role: .destructive) { fields.removeAll { $0.id == v.id }; dirty = true } label: { Image(systemName: "trash") }.accessibilityLabel("Odstrániť pole")
            }
            .buttonStyle(.borderless).disabled(working)
        }
    }

    // MARK: načítanie a zápis

    private func load() async {
        do {
            guard let f = doc.file else { throw DavError.parse }
            let o = try await DocIO.dict(dav, f.path)
            let list = ((o["concept"] as? [String: Any])?["sections"] as? [[String: Any]]) ?? []
            fields = list.map { s -> ConceptField in
                let lines = ((s["items"] as? [[String: Any]]) ?? []).map { i -> String in
                    String(repeating: "  ", count: max(0, min(3, i["lvl"] as? Int ?? 0))) + plain(i["text"] as? String ?? "")
                }.joined(separator: "\n")
                return ConceptField(id: s["id"] as? String ?? newId("k"), title: s["title"] as? String ?? "", text: lines, saved: lines, kind: s["kind"] as? String ?? "",
                                    photos: ((s["photos"] as? [[String: Any]]) ?? []).map(ConceptPhoto.init), raw: s)
            }
            if !fields.contains(where: { $0.kind.isEmpty }) { fields.insert(ConceptField(id: newId("k"), title: "Obsahový koncept", text: "", saved: "", kind: "", photos: [], raw: [:]), at: 0) }
            loaded = true
            if let c = chat { used(); sheet = nil; await add(c) }
        } catch { err = error.localizedDescription }
    }

    @discardableResult private func save() async -> Bool {
        guard loaded else { return false }
        do {
            guard let f = doc.file else { throw DavError.parse }
            var o = try await DocIO.dict(dav, f.path)           // najnovší súbor – prepíše sa iba koncept
            let sections = fields.map { s -> [String: Any] in
                var n = s.raw
                if !s.kind.isEmpty { return n }
                n["id"] = s.id; n["title"] = s.title; n["photos"] = s.photos.map(\.raw)
                if s.text != s.saved || n["items"] == nil {
                    n["items"] = s.text.components(separatedBy: "\n").compactMap { line -> [String: Any]? in
                        var t = line.trimmingCharacters(in: .whitespaces)
                        if t.isEmpty { return nil }
                        var lead = 0
                        for ch in line { if ch == " " { lead += 1 } else if ch == "\t" { lead += 2 } else { break } }
                        if t.hasPrefix("- ") || t.hasPrefix("• ") { t = String(t.dropFirst(2)) }
                        return ["id": newId("i"), "text": t, "lvl": min(3, lead / 2)]
                    }
                }
                return n
            }
            var c = (o["concept"] as? [String: Any]) ?? [:]
            c["sections"] = sections; c["m"] = nowMs()
            o["concept"] = c
            var nc = (o["nextcloud"] as? [String: Any]) ?? [:]
            if (nc["dir"] as? String ?? "").isEmpty && fields.contains(where: { !$0.photos.isEmpty }) { nc["dir"] = "/" + doc.folder.path + "/PODKLADY"; o["nextcloud"] = nc }
            try await DocIO.save(dav, f.path, o)
            for i in fields.indices where fields[i].kind.isEmpty { fields[i].saved = fields[i].text; fields[i].raw = sections[i] }
            dirty = false
            if !working { status = "Koncept je uložený." }
            return true
        } catch { status = "Uloženie zlyhalo: " + error.localizedDescription; return false }
    }

    // MARK: fotky

    private func addPicked(_ items: [PhotosPickerItem]) async {
        working = true; status = "Pripravujem fotky…"
        var imgs: [UIImage] = []
        for it in items { if let d = try? await it.loadTransferable(type: Data.self), let i = UIImage(data: d) { imgs.append(i) } }
        await upload(imgs)
    }

    /// Nahrá fotky do priečinka PODKLADY v cloude a pridá ich do poľa `target` (s náhľadom ako na Macu).
    private func upload(_ imgs: [UIImage]) async {
        guard !imgs.isEmpty else { working = false; status = ""; return }
        working = true
        defer { working = false }
        var sent = 0
        do {
            let dir = doc.folder.path + "/PODKLADY"
            try await dav.mkcol(dir)
            let title = fields.first { $0.id == target }?.title ?? ""
            let base = String(("Koncept_" + title).folding(options: .diacriticInsensitive, locale: nil).map { $0.isASCII && ($0.isLetter || $0.isNumber) ? $0 : "_" }.prefix(60))
            let df = DateFormatter(); df.locale = Locale(identifier: "en_US_POSIX"); df.dateFormat = "yyyyMMddHHmmss"
            for (n, img) in imgs.enumerated() {
                status = "Nahrávam fotku \(n + 1) z \(imgs.count)…"
                guard let jpg = img.jpegData(compressionQuality: 0.9), let small = img.scaled(1400).jpegData(compressionQuality: 0.86) else { continue }
                let name = "\(base)_\(df.string(from: Date()))_\(newId("")).jpg"
                try await dav.upload(dir + "/" + name, jpg)
                let url = await dav.link(dir + "/" + name)
                let raw: [String: Any] = ["id": newId("m"), "kind": "photo", "url": url, "title": "", "thumb": "data:image/jpeg;base64," + small.base64EncodedString()]
                guard let i = fields.firstIndex(where: { $0.id == target }) ?? fields.firstIndex(where: { $0.kind.isEmpty }) else { break }
                fields[i].photos.append(ConceptPhoto(raw)); sent += 1; dirty = true
            }
            if await save() { status = "Fotky sú v cloude (\(sent)) a v koncepte." }
        } catch {
            if sent > 0 { await save() }
            status = "Nahrávanie zlyhalo: " + error.localizedDescription
        }
    }

    // MARK: správy z WhatsAppu

    private func add(_ c: WAChat) async {
        let lines = c.messages.filter { !$0.text.isEmpty }.map { m in
            (m.who.isEmpty ? "" : m.who + ": ") + m.text.replacingOccurrences(of: "\n", with: " ")
        }
        if !fields.contains(where: { $0.kind.isEmpty && $0.title == "WhatsApp" }) {
            fields.append(ConceptField(id: newId("k"), title: "WhatsApp", text: "", saved: "", kind: "", photos: [], raw: [:]))
        }
        guard let i = fields.firstIndex(where: { $0.kind.isEmpty && $0.title == "WhatsApp" }) else { return }
        if !lines.isEmpty { fields[i].text += (fields[i].text.isEmpty ? "" : "\n") + lines.joined(separator: "\n") }
        dirty = true
        target = fields[i].id
        let imgs = c.messages.flatMap(\.media).compactMap { c.files[$0] }.compactMap { UIImage(data: $0) }
        if imgs.isEmpty { if await save() { status = "Správy sú vložené do poľa WhatsApp." } } else { await upload(imgs) }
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
                    Button { if on.remove(m.id) == nil { on.insert(m.id) } } label: {
                        HStack(alignment: .top, spacing: 10) {
                            Image(systemName: on.contains(m.id) ? "checkmark.circle.fill" : "circle").foregroundColor(on.contains(m.id) ? .rdAcc : .secondary)
                            VStack(alignment: .leading, spacing: 2) {
                                if !m.who.isEmpty { Text(m.who + (m.date.map { " · " + $0.formatted(date: .numeric, time: .shortened) } ?? "")).font(.caption).foregroundColor(.secondary) }
                                if !m.text.isEmpty { Text(m.text).font(.subheadline).foregroundColor(.primary).lineLimit(6) }
                                if !m.media.isEmpty { Label(m.media.allSatisfy { chat.files[$0] != nil } ? "Fotka" : "Príloha sa neprenesie", systemImage: "paperclip").font(.caption).foregroundColor(.secondary) }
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
