import Foundation

/// Prepisy videí priamo v iPhone (rovnaký postup ako na Macu): titulky z Vimea, inak zvuk prepíše Groq.
/// Prepis sa pamätá v tomto iPhone podľa adresy videa; súbory v knižnici sa nemenia.
@MainActor
enum Transcripts {
    private static let slot = "video.transcripts"
    static var cache: [String: String] { (UserDefaults.standard.dictionary(forKey: slot) as? [String: String]) ?? [:] }

    /// Prednastavené kľúče ako na Macu – čítajú sa z web/app.js pribaleného v appke.
    private static func key(_ name: String) -> String {
        guard let u = Bundle.main.url(forResource: "app", withExtension: "js", subdirectory: "web"),
              let s = try? String(contentsOf: u, encoding: .utf8),
              let r = s.range(of: name + " = '[^']+'", options: .regularExpression) else { return "" }
        return String(s[r].dropFirst(name.count + 4).dropLast())
    }

    /// Vlastný Vimeo token (iba v Kľúčenke); keď nie je zadaný, použije sa vstavaný.
    static var ownVimeo: String { Keychain.load(account: "vimeo") ?? "" }
    static func setVimeo(_ t: String) {
        let v = t.trimmingCharacters(in: .whitespacesAndNewlines)
        if v.isEmpty { Keychain.delete(account: "vimeo") } else { Keychain.save(v, account: "vimeo") }
    }

    /// Načíta chýbajúce prepisy; vráti hlásenia o videách, ktoré sa nepodarili.
    static func fill(_ videos: [[String: String]], status: (String) -> Void) async -> [String] {
        var errors: [String] = []
        for (n, v) in videos.enumerated() {
            guard let url = v["url"], let id = v["id"], !id.isEmpty, cache[url] == nil else { continue }
            let name = v["name"] ?? "video"
            status("Prepis videa \(n + 1)/\(videos.count) – \(name)…")
            do {
                var t = (try? await subtitles(id)) ?? ""
                if t.isEmpty { t = try await whisper(id) }
                if t.isEmpty { throw rdError("Prepis je prázdny.") }
                var c = cache; c[url] = t
                UserDefaults.standard.set(c, forKey: slot)
            } catch { errors.append("\(name): \(error.localizedDescription)") }
        }
        return errors
    }

    private static func get(_ address: String, _ headers: [String: String] = [:]) async throws -> Data {
        guard let u = URL(string: address) else { throw DavError.badURL }
        var r = URLRequest(url: u, timeoutInterval: 300)
        for (k, v) in headers { r.setValue(v, forHTTPHeaderField: k) }
        let (d, resp) = try await URLSession.shared.data(for: r)
        let code = (resp as? HTTPURLResponse)?.statusCode ?? 0
        if code >= 400 { throw rdError(code == 401 || code == 403 ? "Server odmietol prístup (HTTP \(code))." : "Server neodpovedá (HTTP \(code)).") }
        return d
    }

    private static func vimeo(_ path: String) async throws -> [String: Any] {
        let token = ownVimeo.isEmpty ? key("VIMEO_TOKEN") : ownVimeo
        let d: Data
        do { d = try await get("https://api.vimeo.com" + path, ["Authorization": "bearer " + token, "Accept": "application/vnd.vimeo.*+json;version=3.4"]) }
        catch let e where e.localizedDescription.contains("HTTP 401") { throw rdError("Vimeo odmietlo token (HTTP 401). Zadajte platný v Nastaveniach › Prepisy videí.") }
        return (try JSONSerialization.jsonObject(with: d)) as? [String: Any] ?? [:]
    }

    private static func subtitles(_ id: String) async throws -> String {
        let j = try await vimeo("/videos/\(id)/texttracks")
        let tracks = ((j["data"] as? [[String: Any]]) ?? []).filter { ($0["active"] as? Bool) != false && $0["link"] is String }
        let local = tracks.first { ($0["language"] as? String ?? "").lowercased().hasPrefix("sk") || ($0["language"] as? String ?? "").lowercased().hasPrefix("cs") }
        guard let link = (local ?? tracks.first)?["link"] as? String else { return "" }
        let srt = String(decoding: try await get(link), as: UTF8.self)
        return RDJS.shared.call("rdSrt", [srt]) ?? ""
    }

    private static func whisper(_ id: String) async throws -> String {
        let j = try await vimeo("/videos/\(id)?fields=files.link,files.size,download.link,download.size")
        let files = (((j["files"] as? [[String: Any]]) ?? []) + ((j["download"] as? [[String: Any]]) ?? []))
            .compactMap { f -> (link: String, size: Int)? in if let l = f["link"] as? String, let s = f["size"] as? Int, s > 0 { return (l, s) }; return nil }
            .sorted { $0.size < $1.size }
        if files.isEmpty { throw rdError("Vimeo nemá titulky a nedáva súbor videa na prepis.") }
        guard let f = files.first(where: { $0.size <= 24 * 1048576 }) else { throw rdError("Vimeo nemá titulky a video je príliš veľké na prepis (limit 24 MB).") }
        let video = try await get(f.link)
        let border = "----rdc" + UUID().uuidString
        var body = Data()
        func add(_ s: String) { body.append(Data(s.utf8)) }
        for (k, v) in [("model", "whisper-large-v3-turbo"), ("response_format", "verbose_json")] { add("--\(border)\r\nContent-Disposition: form-data; name=\"\(k)\"\r\n\r\n\(v)\r\n") }
        add("--\(border)\r\nContent-Disposition: form-data; name=\"file\"; filename=\"video.mp4\"\r\nContent-Type: video/mp4\r\n\r\n")
        body.append(video)
        add("\r\n--\(border)--\r\n")
        guard let u = URL(string: "https://api.groq.com/openai/v1/audio/transcriptions") else { throw DavError.badURL }
        var r = URLRequest(url: u, timeoutInterval: 600)
        r.httpMethod = "POST"
        r.setValue("Bearer " + key("GROQ_KEY"), forHTTPHeaderField: "Authorization")
        r.setValue("multipart/form-data; boundary=" + border, forHTTPHeaderField: "Content-Type")
        let (d, resp) = try await URLSession.shared.upload(for: r, from: body)
        let code = (resp as? HTTPURLResponse)?.statusCode ?? 0
        if code != 200 { throw rdError("Groq prepis zlyhal (\(code)).") }
        return RDJS.shared.call("rdSeg", [String(decoding: d, as: UTF8.self)]) ?? ""
    }
}
