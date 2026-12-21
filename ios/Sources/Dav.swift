import Foundation

struct DavItem: Identifiable, Hashable {
    let name: String
    let isDir: Bool
    let path: String          // cesta od koreňa používateľa, bez úvodného lomítka
    var modified: Date? = nil // čas poslednej zmeny na serveri
    var id: String { path }
}

enum DavError: LocalizedError {
    case badURL, http(Int), parse
    var errorDescription: String? {
        switch self {
        case .badURL: return "Neplatná adresa servera."
        case .http(let c): return c == 401 ? "Nesprávne meno alebo heslo (401)." : c == 404 ? "Priečinok sa nenašiel (404)." : "Server odpovedal chybou \(c)."
        case .parse: return "Odpoveď servera sa nedá prečítať."
        }
    }
}

/// Čítanie z Nextcloudu cez WebDAV (iba GET a PROPFIND).
final class Dav {
    let server: String
    let user: String
    let auth: String
    let root = "RUNDOWN APPS"

    init(server: String, user: String, password: String) {
        var s = server.trimmingCharacters(in: .whitespacesAndNewlines)
        if !s.lowercased().hasPrefix("http") { s = "https://" + s }
        while s.hasSuffix("/") { s.removeLast() }
        self.server = s
        self.user = user
        self.auth = "Basic " + Data("\(user):\(password)".utf8).base64EncodedString()
    }

    private func url(_ path: String) -> URL? {
        let enc = { (p: String) -> String in p.addingPercentEncoding(withAllowedCharacters: CharacterSet.urlPathAllowed.subtracting(CharacterSet(charactersIn: "/"))) ?? p }
        let u = user.addingPercentEncoding(withAllowedCharacters: .urlPathAllowed) ?? user
        var s = server + "/remote.php/dav/files/" + u
        for part in path.split(separator: "/") { s += "/" + enc(String(part)) }
        return URL(string: s)
    }

    private func request(_ path: String, method: String, depth: String? = nil, range: String? = nil, body: Data? = nil) async throws -> Data {
        guard let u = url(path) else { throw DavError.badURL }
        var r = URLRequest(url: u)
        r.httpMethod = method
        r.timeoutInterval = 60
        r.setValue(auth, forHTTPHeaderField: "Authorization")
        if let d = depth { r.setValue(d, forHTTPHeaderField: "Depth") }
        if let g = range { r.setValue(g, forHTTPHeaderField: "Range") }
        if method == "PROPFIND" {
            r.setValue("application/xml", forHTTPHeaderField: "Content-Type")
            r.httpBody = Data("<?xml version=\"1.0\"?><d:propfind xmlns:d=\"DAV:\"><d:prop><d:resourcetype/><d:getlastmodified/></d:prop></d:propfind>".utf8)
        }
        if let b = body { r.httpBody = b; r.setValue("application/json", forHTTPHeaderField: "Content-Type"); r.timeoutInterval = 120 }
        let (data, resp) = try await URLSession.shared.data(for: r)
        if let h = resp as? HTTPURLResponse, h.statusCode >= 400 { throw DavError.http(h.statusCode) }
        return data
    }

    func list(_ path: String) async throws -> [DavItem] {
        let data = try await request(path, method: "PROPFIND", depth: "1")
        let p = PropParser()
        let x = XMLParser(data: data)
        x.shouldProcessNamespaces = true
        x.delegate = p
        guard x.parse() else { throw DavError.parse }
        let prefix = "/remote.php/dav/files/"
        var out: [DavItem] = []
        for (i, e) in p.entries.enumerated() {
            if i == 0 { continue }          // prvý záznam je samotný priečinok
            let dec = e.href.removingPercentEncoding ?? e.href
            var rel = dec
            if let r = rel.range(of: prefix) { rel = String(rel[r.upperBound...]) }
            if let slash = rel.firstIndex(of: "/") { rel = String(rel[rel.index(after: slash)...]) } else { rel = "" }
            while rel.hasSuffix("/") { rel.removeLast() }
            let name = rel.split(separator: "/").last.map(String.init) ?? rel
            if name.isEmpty { continue }
            out.append(DavItem(name: name.precomposedStringWithCanonicalMapping, isDir: e.isDir, path: rel, modified: e.mod))
        }
        return out
    }

    func get(_ path: String) async throws -> Data { try await request(path, method: "GET") }
    /// Zápis súboru (WebDAV PUT) – prepíše existujúci.
    func put(_ path: String, _ data: Data) async throws { _ = try await request(path, method: "PUT", body: data) }
    /// Vytvorenie priečinka; ak už existuje (405), nič sa nestane.
    func mkcol(_ path: String) async throws {
        do { _ = try await request(path, method: "MKCOL") } catch DavError.http(let c) where c == 405 { }
    }
    func head(_ path: String, bytes: Int = 65536) async throws -> Data { try await request(path, method: "GET", range: "bytes=0-\(bytes - 1)") }
}

private final class PropParser: NSObject, XMLParserDelegate {
    struct Entry { var href = ""; var isDir = false; var mod: Date? = nil }
    static let df: DateFormatter = { let f = DateFormatter(); f.locale = Locale(identifier: "en_US_POSIX"); f.dateFormat = "EEE, dd MMM yyyy HH:mm:ss zzz"; return f }()
    var entries: [Entry] = []
    private var cur: Entry?
    private var text = ""
    func parser(_ parser: XMLParser, didStartElement name: String, namespaceURI: String?, qualifiedName q: String?, attributes a: [String: String] = [:]) {
        if name == "response" { cur = Entry() }
        if name == "collection" { cur?.isDir = true }
        text = ""
    }
    func parser(_ parser: XMLParser, foundCharacters s: String) { text += s }
    func parser(_ parser: XMLParser, didEndElement name: String, namespaceURI: String?, qualifiedName q: String?) {
        if name == "href" { cur?.href = text.trimmingCharacters(in: .whitespacesAndNewlines) }
        if name == "getlastmodified" { cur?.mod = PropParser.df.date(from: text.trimmingCharacters(in: .whitespacesAndNewlines)) }
        if name == "response", let c = cur { entries.append(c); cur = nil }
    }
}
