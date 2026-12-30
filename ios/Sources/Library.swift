import SwiftUI

/// Dokument knižnice (priečinok so súborom .rundown). Druh: scen | pres | dispo | plan | log
struct DocInfo: Identifiable, Hashable, Codable {
    let folder: DavItem
    let file: DavItem?
    var kind: String
    var work: Bool             // pripnuté hore (ako na Macu)
    var name = ""            // názov z dokumentu
    var docId = ""
    var link = ""            // id scenára, s ktorým je prepojený
    var days = 0
    var scenes = 0
    var concept: Bool? = nil      // scenár má zatiaľ iba koncept (voliteľné – staršia uložená knižnica ho nemá)
    var final = false
    var written: Bool? = nil   // má aspoň jeden rozpísaný deň (staršia uložená knižnica to nemá)
    var workAt = 0.0
    var ep = ""              // S03E05
    var id: String { folder.path }
    /// stav scenára ako na Macu: FINAL / WORK / KONCEPT; ostatné dokumenty ho nemajú
    var state: String? { kind != "scen" ? nil : final ? "FINAL" : written == true ? "WORK" : "KONCEPT" }
    /// poradie: pripnuté, potom WORK, potom ostatné
    var rank: Int { work ? 2 : state == "WORK" ? 1 : 0 }
    var title: String { name.isEmpty ? folder.name : name }
    var modified: Date? { file?.modified ?? folder.modified }
}

/// Uložený stav jednej knižnice – ukáže sa hneď po otvorení appky.
private struct LibSnap: Codable { var docs: [DocInfo]; var casting: [DavItem] }

/// Dokumenty vybranej knižnice. Najprv sa ukáže uložený stav z telefónu, potom sa na pozadí načítajú iba zmenené priečinky (ETag).
@MainActor
final class LibStore: ObservableObject {
    let dav: Dav
    @Published var libs: [DavItem] = []
    @Published var lib: DavItem?
    @Published var docs: [DocInfo] = []
    @Published var casting: [DavItem] = []
    @Published var loading = false
    @Published var err = ""
    @Published var offline = false            // ukazuje sa uložený stav, cloud neodpovedá
    @Published var note = ""                  // krátke hlásenie dole

    @Published var updated: Date?             // kedy sa vybraná knižnica naposledy celá načítala z cloudu

    private var gen = 0
    private var last = Date.distantPast

    init(dav: Dav) { self.dav = dav }

    func start() async {
        if !libs.isEmpty { return }
        DiskCache.prune()
        libs = dav.cache.json("libs", [DavItem].self) ?? []
        let saved = UserDefaults.standard.string(forKey: "lib") ?? ""
        if let p = libs.first(where: { $0.name == saved }) ?? libs.first { show(p) }
        await loadLibs()
        if lib == nil, let p = libs.first(where: { $0.name == saved }) ?? libs.first { show(p) }
        await reload(force: false, list: false)
    }

    private func loadLibs() async {
        do {
            let now = try await dav.list(dav.root + "/01 LIBRARY").filter { $0.isDir && !$0.name.hasPrefix(".") }.sorted { $0.name < $1.name }
            if now != libs { libs = now; dav.cache.putJSON("libs", libs) }
            offline = false; err = ""
        } catch { fail(error) }
    }

    private func fail(_ e: Error) {
        if docs.isEmpty && casting.isEmpty { err = e.localizedDescription } else { offline = true }
    }

    /// Uložený stav knižnice (bez internetu).
    private func show(_ l: DavItem) {
        lib = l
        updated = UserDefaults.standard.object(forKey: "updated:" + l.path) as? Date
        let s = dav.cache.json("lib:" + l.path, LibSnap.self)
        docs = s?.docs ?? []
        casting = s?.casting ?? []
    }

    private func keep() {
        if let l = lib { dav.cache.putJSON("lib:" + l.path, LibSnap(docs: docs, casting: casting)) }
    }

    func select(_ l: DavItem) async {
        err = ""
        show(l)
        UserDefaults.standard.set(l.name, forKey: "lib")
        await reload(force: false, list: false)
    }

    /// Návrat do appky: obnoví na pozadí, najviac raz za minútu.
    func wake() async {
        if lib == nil || loading || Date().timeIntervalSince(last) < 60 { return }
        await reload(force: false)
    }

    /// `list` = znova načíta aj zoznam knižníc (appka môže byť na pozadí otvorená celé dni).
    func reload(force: Bool = true, list: Bool = true) async {
        gen += 1
        let my = gen                          // pomalšia odpoveď starej knižnice nesmie prepísať novú
        loading = true; err = ""
        defer { if my == gen { loading = false } }
        if list || lib == nil {
            await loadLibs()
            if my != gen { return }
            // vybraná knižnica už v cloude nie je (premenovaná alebo zmazaná)
            if !offline, let p = libs.first, !libs.contains(where: { $0.path == lib?.path }) { show(p) }
        }
        guard let l = lib else { return }
        do {
            let items = try await dav.list(l.path)
            if my != gen { return }
            let folders = items.filter { $0.isDir && !["ARCHIVE", "CASTING", "EXPORT"].contains($0.name.uppercased()) && !$0.name.hasPrefix(".") }
            var pdfs = casting
            if let c = items.first(where: { $0.isDir && $0.name.uppercased() == "CASTING" }) {
                if let p = try? await dav.list(c.path) { pdfs = p.filter { !$0.isDir && $0.name.lowercased().hasSuffix(".presentation.json") } }
            } else { pdfs = [] }
            let old = Dictionary(docs.map { ($0.folder.path, $0) }, uniquingKeysWith: { a, _ in a })
            var out: [DocInfo] = [], todo: [DavItem] = [], missed = false
            for f in folders {
                if !force, let o = old[f.path], o.concept != nil, !f.etag.isEmpty, o.folder.etag == f.etag { out.append(o) } else { todo.append(f) }
            }
            let first = docs.isEmpty
            let dav = self.dav
            await withTaskGroup(of: DocInfo?.self) { g in
                var next = 0
                func add() {
                    guard next < todo.count else { return }
                    let f = todo[next]; next += 1
                    let o = old[f.path]
                    g.addTask { await LibStore.info(dav, f, o) }
                }
                for _ in 0..<4 { add() }
                while let r = await g.next() {
                    if let r = r {
                        out.append(r)
                        if let f = todo.first(where: { $0.path == r.folder.path }), f.etag != r.folder.etag { missed = true }      // priečinok sa nenačítal, ostal starý záznam
                        if first && my == gen { docs = sorted(out) }          // prvé načítanie: dokumenty pribúdajú postupne
                    }
                    add()
                }
            }
            if my != gen { return }
            casting = pdfs
            docs = sorted(out)
            offline = false
            if !missed { last = Date(); updated = last; UserDefaults.standard.set(last, forKey: "updated:" + l.path) }
            keep()
        } catch { if my == gen { fail(error) } }
    }

    private func sorted(_ a: [DocInfo]) -> [DocInfo] { a.sorted { $0.title.localizedCompare($1.title) == .orderedAscending } }

    /// Údaje dokumentu. Celý súbor ostane v pamäti telefónu, takže sa potom otvorí hneď. Pri výpadku siete ostane starý záznam.
    nonisolated static func info(_ dav: Dav, _ f: DavItem, _ old: DocInfo?) async -> DocInfo? {
        guard let items = try? await dav.list(f.path) else { return old }
        guard let file = items.first(where: { !$0.isDir && $0.name.lowercased().hasSuffix(".rundown") }) else { return nil }
        if let o = old, o.concept != nil, o.written != nil, let of = o.file, of.path == file.path, !file.etag.isEmpty, of.etag == file.etag {
            var same = DocInfo(folder: f, file: file, kind: o.kind, work: o.work)
            same.name = o.name; same.docId = o.docId; same.link = o.link; same.days = o.days; same.scenes = o.scenes; same.concept = o.concept
            same.final = o.final; same.written = o.written; same.workAt = o.workAt; same.ep = o.ep
            return same
        }
        guard let d = try? await dav.get(file) else { return old ?? DocInfo(folder: f, file: file, kind: "scen", work: false) }
        return read(folder: f, file: file, data: d)
    }

    nonisolated static func read(folder: DavItem, file: DavItem, data: Data) -> DocInfo {
        let o = ((try? JSONSerialization.jsonObject(with: data)) as? [String: Any]) ?? [:]
        let k = o["kind"] as? String ?? ""
        var r = DocInfo(folder: folder, file: file, kind: k.isEmpty ? "scen" : k, work: o["work"] as? Bool ?? false)
        r.name = (o["title"] as? String ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        r.docId = o["id"] as? String ?? ""
        r.link = (o["link"] as? [String: Any])?["id"] as? String ?? ""
        r.final = o["final"] as? Bool ?? false
        r.workAt = (o["workAt"] as? NSNumber)?.doubleValue ?? 0
        let days = (o["days"] as? [[String: Any]]) ?? []
        r.days = days.count
        r.written = days.contains { ($0["unassigned"] as? Bool) != true && !(($0["blocks"] as? [Any]) ?? []).isEmpty }
        for d in days { r.scenes += ((d["blocks"] as? [[String: Any]]) ?? []).filter { ["scene", "tmz"].contains($0["type"] as? String ?? "") }.count }
        // iba koncept: zatiaľ žiadny blok a najviac jeden deň (rovnako ako na Macu)
        r.concept = o["concept"] != nil && r.kind == "scen" && days.count <= 1 && !days.contains { !(($0["blocks"] as? [Any]) ?? []).isEmpty }
        let num = { (v: Any?) -> Int in Int("\(v ?? "")".trimmingCharacters(in: .whitespaces)) ?? 0 }
        let s = num(o["season"]), e = num(o["episode"])
        if s > 0 || e > 0 { r.ep = (s > 0 ? String(format: "S%02d", s) : "Sxx") + (e > 0 ? String(format: "E%02d", e) : "Exx") }
        return r
    }

    func docs(_ kind: String) -> [DocInfo] { docs.filter { $0.kind == kind } }

    // MARK: úpravy z prehliadača

    private func patch(_ d: DocInfo, _ change: @escaping (inout [String: Any]) -> Void) async -> Bool {
        guard let f = d.file else { return false }
        do {
            var o = try await DocIO.dict(dav, f.path)
            change(&o)
            let data = try await DocIO.save(dav, f.path, o)
            if let i = docs.firstIndex(where: { $0.id == d.id }) {
                var file = f; file.modified = Date(); file.etag = ""
                var folder = d.folder; folder.etag = ""                      // pri ďalšom obnovení sa údaje overia
                docs[i] = LibStore.read(folder: folder, file: file, data: data)
                keep()
            }
            return true
        } catch { say(error.localizedDescription); return false }
    }

    func say(_ s: String) {
        note = s
        Task { try? await Task.sleep(nanoseconds: 3_500_000_000); if note == s { note = "" } }
    }

    func setLink(_ d: DocInfo, to scen: DocInfo?) async {
        if (scen?.docId ?? "") == d.link { return }
        if let s = scen, s.docId.isEmpty { return }
        let ok = await patch(d) { o in
            if let s = scen { o["link"] = ["id": s.docId, "title": s.title] } else { o.removeValue(forKey: "link") }
        }
        if ok { say(scen.map { "„\(d.title)“ je prepojené so scenárom „\($0.title)“." } ?? "Prepojenie zrušené.") }
    }

    /// Archivovať (presun do <knižnica>/ARCHIVE ako na Macu) alebo zmazať dokument.
    /// Ak je v priečinku viac dokumentov, ide preč iba tento súbor.
    func remove(_ d: DocInfo, archive: Bool) async {
        guard let l = lib, let f = d.file else { return }
        do {
            let items = try await dav.list(d.folder.path)
            let single = items.filter { !$0.isDir && $0.name.lowercased().hasSuffix(".rundown") }.count <= 1
            if archive {
                let arc = l.path + "/ARCHIVE"
                try await dav.mkcol(arc)
                let have = Set(try await dav.list(arc).map { $0.name.lowercased() })
                var name = d.folder.name, n = 2
                while have.contains(name.lowercased()) { name = d.folder.name + " \(n)"; n += 1 }
                if single { try await dav.move(d.folder.path, to: arc + "/" + name) }
                else { try await dav.mkcol(arc + "/" + name); try await dav.move(f.path, to: arc + "/" + name + "/" + f.name) }
            } else {
                try await dav.delete(single ? d.folder.path : f.path)
            }
            docs.removeAll { $0.id == d.id }
            say("„\(d.title)“ je \(archive ? "v archíve" : "zmazané").")
            await reload(force: false)
        } catch { say(error.localizedDescription) }
    }

    func togglePin(_ d: DocInfo) async {
        let on = !d.work
        let ok = await patch(d) { o in
            o["work"] = on
            o["workAt"] = on ? Int64(Date().timeIntervalSince1970 * 1000) : 0
        }
        if ok { say(on ? "Pripnuté hore." : "Odopnuté.") }
    }

    /// WORK ↔ FINAL (pri návrate na WORK si scenár pamätá, že ho nemá sám označiť ako FINAL)
    func toggleFinal(_ d: DocInfo) async {
        let on = !d.final
        let ok = await patch(d) { o in
            o["final"] = on
            if on { o.removeValue(forKey: "finalOff") } else { o["finalOff"] = true }
        }
        if ok { say(on ? "Scenár je FINAL." : "Scenár je znova WORK.") }
    }
}

extension Color {
    init(hex: String) {
        var s = hex.trimmingCharacters(in: .whitespaces)
        if s.hasPrefix("#") { s.removeFirst() }
        var v: UInt64 = 0
        Scanner(string: s).scanHexInt64(&v)
        if s.count != 6 { self = Color.gray; return }
        self = Color(red: Double((v >> 16) & 255) / 255, green: Double((v >> 8) & 255) / 255, blue: Double(v & 255) / 255)
    }
    /// čitateľné písmo na farebnom podklade
    static func textOn(_ hex: String) -> Color {
        var s = hex; if s.hasPrefix("#") { s.removeFirst() }
        var v: UInt64 = 0; Scanner(string: s).scanHexInt64(&v)
        let r = Double((v >> 16) & 255), g = Double((v >> 8) & 255), b = Double(v & 255)
        return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? .black : .white
    }
}
