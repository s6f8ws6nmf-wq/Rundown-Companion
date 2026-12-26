import Foundation
import CryptoKit

/// Pamäť v telefóne: všetko, čo sa raz stiahlo (zoznamy, dokumenty, PDF), ostane uložené a ukáže sa hneď.
/// Na pozadí sa appka cloudu opýta (ETag), či sa niečo zmenilo, a stiahne iba zmeny.
final class DiskCache {
    static var base: URL {
        #if os(tvOS)                     // Apple TV dovolí zapisovať iba do Caches
        let where_: FileManager.SearchPathDirectory = .cachesDirectory
        #else
        let where_: FileManager.SearchPathDirectory = .applicationSupportDirectory
        #endif
        return FileManager.default.urls(for: where_, in: .userDomainMask)[0].appendingPathComponent("rd-cache", isDirectory: true)
    }
    private let dir: URL

    init(scope: String) {
        dir = DiskCache.base.appendingPathComponent(DiskCache.hash(scope), isDirectory: true)
        ensure()
    }

    private func ensure() {
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        var b = DiskCache.base
        var v = URLResourceValues(); v.isExcludedFromBackup = true
        try? b.setResourceValues(v)
    }

    private static func hash(_ s: String) -> String { SHA256.hash(data: Data(s.utf8)).map { String(format: "%02x", $0) }.joined() }
    private func file(_ key: String) -> URL { dir.appendingPathComponent(DiskCache.hash(key)) }
    private func tagFile(_ key: String) -> URL { file(key).appendingPathExtension("etag") }

    func data(_ key: String) -> Data? {
        let f = file(key)
        guard let d = try? Data(contentsOf: f) else { return nil }
        try? FileManager.default.setAttributes([.modificationDate: Date()], ofItemAtPath: f.path)      // naposledy použité
        return d
    }

    func etag(_ key: String) -> String {
        guard FileManager.default.fileExists(atPath: file(key).path) else { return "" }
        return (try? String(contentsOf: tagFile(key), encoding: .utf8)) ?? ""
    }

    func put(_ key: String, _ d: Data, etag: String = "") {
        ensure()
        try? FileManager.default.removeItem(at: tagFile(key))
        do { try d.write(to: file(key), options: .atomic) } catch { try? FileManager.default.removeItem(at: file(key)); return }
        if !etag.isEmpty { try? Data(etag.utf8).write(to: tagFile(key), options: .atomic) }
    }

    func json<T: Decodable>(_ key: String, _ type: T.Type) -> T? { data(key).flatMap { try? JSONDecoder().decode(type, from: $0) } }
    func putJSON<T: Encodable>(_ key: String, _ v: T) { if let d = try? JSONEncoder().encode(v) { put(key, d) } }

    static func clearAll() { try? FileManager.default.removeItem(at: base) }

    private static func each(_ f: (URL, Int, Date) -> Void) {
        let keys: [URLResourceKey] = [.fileSizeKey, .contentModificationDateKey, .isRegularFileKey]
        guard let en = FileManager.default.enumerator(at: base, includingPropertiesForKeys: keys) else { return }
        for case let u as URL in en {
            guard let v = try? u.resourceValues(forKeys: Set(keys)), v.isRegularFile == true else { continue }
            f(u, v.fileSize ?? 0, v.contentModificationDate ?? Date())
        }
    }

    static func size() -> Int { var n = 0; each { _, s, _ in n += s }; return n }

    /// Súbory, ktoré sa 90 dní neotvorili, sa zmažú (kedykoľvek sa dajú stiahnuť znova).
    static func prune() {
        let old = Date().addingTimeInterval(-90 * 86400)
        var gone: [URL] = []
        each { u, _, d in if d < old && u.pathExtension != "etag" { gone.append(u) } }
        for u in gone { try? FileManager.default.removeItem(at: u); try? FileManager.default.removeItem(at: u.appendingPathExtension("etag")) }
    }
}
