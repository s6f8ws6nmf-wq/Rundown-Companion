import Foundation

struct DavItem: Identifiable, Hashable, Codable {
    let name: String
    let isDir: Bool
    let path: String          // cesta od koreňa používateľa, bez úvodného lomítka
    var modified: Date? = nil // čas poslednej zmeny na serveri
    var etag = ""             // značka verzie na serveri (pri priečinku sa zmení aj pri zmene obsahu)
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

/// Cloud cez WebDAV. Všetko stiahnuté ostáva v pamäti telefónu (`cache`); `get` stiahne súbor iba vtedy, keď sa na serveri zmenil.
final class Dav {
    let server: String
    let user: String
    let auth: String
    let root = "RUNDOWN APPS"
    let cache: DiskCache

    init(server: String, user: String, password: String) {
        var s = server.trimmingCharacters(in: .whitespacesAndNewlines)
        if !s.lowercased().hasPrefix("http") { s = "https://" + s }
        while s.hasSuffix("/") { s.removeLast() }
        self.server = s
        self.user = user
        self.cache = DiskCache(scope: s + "|" + user)
        self.auth = "Basic " + Data("\(user):\(password)".utf8).base64EncodedString()
    }

    private func url(_ path: String) -> URL? {
        let enc = { (p: String) -> String in p.addingPercentEncoding(withAllowedCharacters: CharacterSet.urlPathAllowed.subtracting(CharacterSet(charactersIn: "/"))) ?? p }
        let u = user.addingPercentEncoding(withAllowedCharacters: .urlPathAllowed) ?? user
        var s = server + "/remote.php/dav/files/" + u
        for part in path.split(separator: "/") { s += "/" + enc(String(part)) }
        return URL(string: s)
    }

    private func request(_ path: String, method: String, depth: String? = nil, ifNot: String = "", range: String = "", body: Data? = nil, headers: [String: String] = [:]) async throws -> (Data, HTTPURLResponse?) {
        guard let u = url(path) else { throw DavError.badURL }
        var r = URLRequest(url: u)
        r.httpMethod = method
        r.timeoutInterval = 60
        r.cachePolicy = .reloadIgnoringLocalCacheData
        r.setValue(auth, forHTTPHeaderField: "Authorization")
        for (k, v) in headers { r.setValue(v, forHTTPHeaderField: k) }
        if let d = depth { r.setValue(d, forHTTPHeaderField: "Depth") }
        if !ifNot.isEmpty { r.setValue(ifNot, forHTTPHeaderField: "If-None-Match") }
        if !range.isEmpty { r.setValue(range, forHTTPHeaderField: "Range") }
        if method == "PROPFIND" && body == nil {
            r.setValue("application/xml", forHTTPHeaderField: "Content-Type")
            r.httpBody = Data("<?xml version=\"1.0\"?><d:propfind xmlns:d=\"DAV:\"><d:prop><d:resourcetype/><d:getlastmodified/><d:getetag/></d:prop></d:propfind>".utf8)
        }
        if let b = body { r.httpBody = b; r.setValue("application/json", forHTTPHeaderField: "Content-Type"); r.timeoutInterval = 120 }
        let (data, resp) = try await URLSession.shared.data(for: r)
        if let h = resp as? HTTPURLResponse, h.statusCode >= 400 { throw DavError.http(h.statusCode) }
        return (data, resp as? HTTPURLResponse)
    }

    func list(_ path: String) async throws -> [DavItem] {
        let data = try await request(path, method: "PROPFIND", depth: "1").0
        let out = try parse(data)
        cache.putJSON("list:" + path, out)
        return out
    }
    /// Naposledy načítaný obsah priečinka (bez internetu).
    func listCached(_ path: String) -> [DavItem]? { cache.json("list:" + path, [DavItem].self) }

    private func parse(_ data: Data) throws -> [DavItem] {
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
            out.append(DavItem(name: name.precomposedStringWithCanonicalMapping, isDir: e.isDir, path: rel, modified: e.mod, etag: Dav.tag(e.etag)))
        }
        return out
    }

    /// Porovnateľná značka verzie (bez úvodzoviek a prípon, ktoré pridáva server).
    static func tag(_ s: String) -> String {
        s.replacingOccurrences(of: "W/", with: "").replacingOccurrences(of: "\"", with: "").replacingOccurrences(of: "-gzip", with: "").trimmingCharacters(in: .whitespaces)
    }

    /// Súbor z pamäte telefónu, ak tam je.
    func cached(_ path: String) -> Data? { cache.data("file:" + path) }
    func hasCurrent(_ f: DavItem) -> Bool { !f.etag.isEmpty && Dav.tag(cache.etag("file:" + f.path)) == f.etag }

    /// Aktuálny obsah súboru – ak sa na serveri nezmenil, vráti sa uložený bez sťahovania.
    func get(_ path: String) async throws -> Data {
        let k = "file:" + path, old = cache.etag(k)
        let (d, h) = try await request(path, method: "GET", ifNot: old)
        if h?.statusCode == 304 {
            if let c = cache.data(k) { return c }
            let (n, m) = try await request(path, method: "GET")
            cache.put(k, n, etag: m?.value(forHTTPHeaderField: "ETag") ?? "")
            return n
        }
        cache.put(k, d, etag: h?.value(forHTTPHeaderField: "ETag") ?? "")
        return d
    }
    /// Súbor zo zoznamu priečinka: ak je uložená rovnaká verzia, server sa už nepýta.
    func get(_ f: DavItem) async throws -> Data {
        if hasCurrent(f), let c = cached(f.path) { return c }
        return try await get(f.path)
    }
    /// Začiatok súboru (4 kB) – na zistenie druhu dokumentu bez stiahnutia celého.
    func head(_ path: String) async throws -> String { String(decoding: try await request(path, method: "GET", range: "bytes=0-4095").0.prefix(4096), as: UTF8.self) }
    /// Zápis súboru (WebDAV PUT) – prepíše existujúci.
    func put(_ path: String, _ data: Data) async throws {
        let (_, h) = try await request(path, method: "PUT", body: data)
        cache.put("file:" + path, data, etag: h?.value(forHTTPHeaderField: "ETag") ?? h?.value(forHTTPHeaderField: "OC-ETag") ?? "")
    }
    /// Nahratie veľkého súboru (fotka) – bez ukladania do pamäte telefónu.
    func upload(_ path: String, _ data: Data) async throws { _ = try await request(path, method: "PUT", body: data) }
    /// Odkaz na súbor pre tím, rovnaký tvar ako na Macu: server/f/<fileid>, inak priečinok vo Files.
    func link(_ path: String) async -> String {
        let q = "<?xml version=\"1.0\"?><d:propfind xmlns:d=\"DAV:\" xmlns:oc=\"http://owncloud.org/ns\"><d:prop><oc:fileid/></d:prop></d:propfind>"
        if let d = try? await request(path, method: "PROPFIND", depth: "0", body: Data(q.utf8)).0 {
            let s = String(decoding: d, as: UTF8.self)
            if let r = s.range(of: "fileid>[0-9]+<", options: .regularExpression) { return server + "/f/" + s[r].dropFirst(7).dropLast() }
        }
        let cut = path.lastIndex(of: "/") ?? path.startIndex
        let enc = { (t: String) in t.addingPercentEncoding(withAllowedCharacters: .alphanumerics) ?? t }
        return server + "/apps/files/?dir=" + enc("/" + path[..<cut]) + "&scrollto=" + enc(String(path[cut...].dropFirst()))
    }
    /// Zmazanie súboru alebo priečinka (Nextcloud ho dá do svojho koša).
    func delete(_ path: String) async throws { _ = try await request(path, method: "DELETE") }
    /// Presun priečinka; nikdy neprepíše existujúci cieľ.
    func move(_ path: String, to: String) async throws {
        guard let u = url(to) else { throw DavError.badURL }
        _ = try await request(path, method: "MOVE", headers: ["Destination": u.absoluteString, "Overwrite": "F"])
    }
    /// Vytvorenie priečinka; ak už existuje (405), nič sa nestane.
    func mkcol(_ path: String) async throws {
        do { _ = try await request(path, method: "MKCOL") } catch DavError.http(let c) where c == 405 { }
    }
}

private final class PropParser: NSObject, XMLParserDelegate {
    struct Entry { var href = ""; var isDir = false; var mod: Date? = nil; var etag = "" }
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
        if name == "getetag" { cur?.etag = text }
        if name == "response", let c = cur { entries.append(c); cur = nil }
    }
}
