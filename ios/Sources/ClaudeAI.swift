import Foundation

/// Claude (Anthropic API): kľúč je iba v Kľúčenke tohto iPhonu, nikam sa nesynchronizuje ani neposiela inam ako na api.anthropic.com.
enum ClaudeAI {
    struct Model: Identifiable { let id: String; let name: String }
    static let models: [Model] = [Model(id: "claude-haiku-5-5", name: "Haiku – rýchly a lacný"), Model(id: "claude-sonnet-5-5", name: "Sonnet – kvalitnejší")]

    static var key: String { Keychain.load(account: "claude") ?? "" }
    static func setKey(_ k: String) {
        let t = k.trimmingCharacters(in: .whitespacesAndNewlines)
        if t.isEmpty { Keychain.delete(account: "claude") } else { Keychain.save(t, account: "claude") }
    }

    /// približná cena v USD (za 1 mil. tokenov: Sonnet 2 / 10, Haiku 0,1 / 0,5, nad 100 tis. vstupných tokenov 0,5 / 2,5)
    static func price(model: String, inp: Int, out: Int) -> Double {
        var a = 2.0, b = 10.0
        if model.contains("haiku") { a = inp > 100_000 ? 0.5 : 0.1; b = inp > 100_000 ? 2.5 : 0.5 }
        return (Double(inp) * a + Double(out) * b) / 1_000_000
    }

    static func money(_ usd: Double) -> String {
        let f = { (v: Double) -> String in String(format: usd < 0.1 ? "%.3f" : "%.2f", v).replacingOccurrences(of: ".", with: ",") }
        return "\(f(usd)) USD (≈ \(f(usd * 0.93)) €)"
    }

    static func call(system: String, user: String, model: String, files: [[String: Any]] = []) async throws -> (text: String, inp: Int, out: Int) {
        guard let url = URL(string: "https://api.anthropic.com/v1/messages") else { throw DavError.badURL }
        var r = URLRequest(url: url)
        r.httpMethod = "POST"
        r.timeoutInterval = 900
        r.setValue("application/json", forHTTPHeaderField: "Content-Type")
        r.setValue(key, forHTTPHeaderField: "x-api-key")
        r.setValue("2023-06-01", forHTTPHeaderField: "anthropic-version")
        let body: [String: Any] = ["model": model, "max_tokens": 16000, "temperature": 0.6, "system": system, "messages": [["role": "user", "content": files.isEmpty ? user as Any : (files + [["type": "text", "text": user]]) as Any]]]
        r.httpBody = try JSONSerialization.data(withJSONObject: body)
        let (data, resp) = try await URLSession.shared.data(for: r)
        let code = (resp as? HTTPURLResponse)?.statusCode ?? 0
        let j = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any]
        if code != 200 {
            let msg = ((j?["error"] as? [String: Any])?["message"] as? String) ?? ""
            throw NSError(domain: "claude", code: code, userInfo: [NSLocalizedDescriptionKey: "Claude chyba \(code)\(msg.isEmpty ? "" : ": " + msg)\(code == 401 ? " (skontrolujte API kľúč)" : "")"])
        }
        let parts = (j?["content"] as? [[String: Any]]) ?? []
        let text = parts.filter { ($0["type"] as? String) == "text" }.compactMap { $0["text"] as? String }.joined()
        if text.isEmpty { throw NSError(domain: "claude", code: 0, userInfo: [NSLocalizedDescriptionKey: "Claude nevrátil text."]) }
        let u = j?["usage"] as? [String: Any]
        let inp = (u?["input_tokens"] as? Int ?? 0) + (u?["cache_creation_input_tokens"] as? Int ?? 0) + (u?["cache_read_input_tokens"] as? Int ?? 0)
        return (text, inp, u?["output_tokens"] as? Int ?? 0)
    }

    // spotreba na jeden scenár (iba v tomto zariadení)
    static func used(_ id: String) -> Double { UserDefaults.standard.double(forKey: "aiUse." + id) }
    static func addUsed(_ id: String, _ usd: Double) { UserDefaults.standard.set(used(id) + usd, forKey: "aiUse." + id) }
}
