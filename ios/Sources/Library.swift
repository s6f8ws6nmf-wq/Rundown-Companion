import SwiftUI

/// Dokument knižnice (priečinok so súborom .rundown). Druh: scen | pres | dispo | plan | log
struct DocInfo: Identifiable, Hashable {
    let folder: DavItem
    let file: DavItem?
    let kind: String
    let work: Bool
    var id: String { folder.path }
    var title: String { folder.name }
}

func regexFirst(_ pattern: String, in text: String) -> String? {
    guard let re = try? NSRegularExpression(pattern: pattern),
          let m = re.firstMatch(in: text, range: NSRange(text.startIndex..., in: text)),
          m.numberOfRanges > 1, let r = Range(m.range(at: 1), in: text) else { return nil }
    return String(text[r])
}

/// Zoznam dokumentov vybranej knižnice, rozdelený podľa druhu. Druh sa číta zo začiatku súboru (Range), inak z celého.
final class LibStore: ObservableObject {
    let dav: Dav
    @Published var libs: [DavItem] = []
    @Published var lib: DavItem?
    @Published var docs: [DocInfo] = []
    @Published var castingPDFs: [DavItem] = []
    @Published var loading = false
    @Published var err = ""

    private var gen = 0

    init(dav: Dav) { self.dav = dav }

    func start() async {
        do {
            let l = try await dav.list(dav.root + "/01 LIBRARY").filter { $0.isDir && !$0.name.hasPrefix(".") }.sorted { $0.name < $1.name }
            libs = l
            let saved = UserDefaults.standard.string(forKey: "lib") ?? ""
            let pick = l.first { $0.name == saved } ?? l.first
            if let p = pick { await select(p) }
        } catch { err = error.localizedDescription }
    }

    func select(_ l: DavItem) async {
        lib = l
        docs = []; castingPDFs = []          // nech sa neukazuje obsah predošlej knižnice
        UserDefaults.standard.set(l.name, forKey: "lib")
        await reload()
    }

    func reload() async {
        guard let l = lib else { return }
        gen += 1
        let my = gen                          // pomalšia odpoveď starej knižnice nesmie prepísať novú
        loading = true; err = ""
        defer { if my == gen { loading = false } }
        do {
            let items = try await dav.list(l.path)
            if my != gen { return }
            let folders = items.filter { $0.isDir && !["ARCHIVE", "CASTING", "EXPORT"].contains($0.name.uppercased()) && !$0.name.hasPrefix(".") }
            var pdfs: [DavItem] = []
            if let c = items.first(where: { $0.isDir && $0.name.uppercased() == "CASTING" }) {
                pdfs = (try? await dav.list(c.path).filter { $0.name.lowercased().hasSuffix(".pdf") }) ?? []
            }
            var out: [DocInfo] = []
            let dav = self.dav
            await withTaskGroup(of: DocInfo?.self) { g in
                var next = 0
                func add() {
                    guard next < folders.count else { return }
                    let f = folders[next]; next += 1
                    g.addTask { await LibStore.info(dav, f) }
                }
                for _ in 0..<4 { add() }
                while let r = await g.next() { if let r = r { out.append(r) }; add() }
            }
            if my != gen { return }
            castingPDFs = pdfs
            docs = out.sorted { $0.title.localizedCompare($1.title) == .orderedAscending }
        } catch { err = error.localizedDescription }
    }

    static func info(_ dav: Dav, _ f: DavItem) async -> DocInfo? {
        guard let items = try? await dav.list(f.path),
              let file = items.first(where: { !$0.isDir && $0.name.lowercased().hasSuffix(".rundown") }) else { return nil }
        var kind = "scen", work = false
        if let d = try? await dav.head(file.path) {
            var text = String(decoding: d, as: UTF8.self)
            if regexFirst("\"kind\"\\s*:\\s*\"(\\w*)\"", in: text) == nil, let full = try? await dav.get(file.path) { text = String(decoding: full, as: UTF8.self) }
            let k = regexFirst("\"kind\"\\s*:\\s*\"(\\w*)\"", in: text) ?? ""
            kind = k.isEmpty ? "scen" : k
            work = text.range(of: "\"work\"\\s*:\\s*true", options: .regularExpression) != nil
        }
        return DocInfo(folder: f, file: file, kind: kind, work: work)
    }

    func docs(_ kind: String) -> [DocInfo] { docs.filter { $0.kind == kind } }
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
