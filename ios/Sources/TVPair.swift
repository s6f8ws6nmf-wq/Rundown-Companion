import SwiftUI
import CryptoKit

/// Prihlásenie Apple TV: TV ukáže QR kód, iPhone mu po potvrdení pošle prihlásenie do cloudu.
/// Údaje idú iba v domácej sieti a sú zašifrované kľúčom z QR kódu (AES-GCM).
struct TVTarget: Identifiable {
    let ip: String, port: Int
    let key: SymmetricKey
    var id: String { "\(ip):\(port)" }

    /// rundowntv://pair?ip=…&port=…&k=…  – iba adresy z domácej siete
    init?(_ u: URL) {
        guard u.scheme == "rundowntv", let c = URLComponents(url: u, resolvingAgainstBaseURL: false), c.host == "pair" else { return nil }
        var q: [String: String] = [:]
        for i in c.queryItems ?? [] { q[i.name] = i.value ?? "" }
        let n = (q["ip"] ?? "").split(separator: ".", omittingEmptySubsequences: false).compactMap { UInt8($0) }
        let home = n.count == 4 && (n[0] == 10 || (n[0] == 192 && n[1] == 168) || (n[0] == 172 && (16...31).contains(n[1])))
        var b = (q["k"] ?? "").replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
        while b.count % 4 != 0 { b += "=" }
        guard home, let p = Int(q["port"] ?? ""), (1...65535).contains(p), let raw = Data(base64Encoded: b), raw.count == 32 else { return nil }
        ip = q["ip"]!; port = p; key = SymmetricKey(data: raw)
    }

    /// Vráti text pre používateľa.
    func send() async -> String {
        guard let s = Keychain.load(account: "login"), let login = s.data(using: .utf8),
              let box = try? AES.GCM.seal(login, using: key).combined,
              let url = URL(string: "http://\(ip):\(port)/pair") else { return "Prihlásenie sa nepodarilo pripraviť." }
        var r = URLRequest(url: url, timeoutInterval: 15)
        r.httpMethod = "POST"; r.httpBody = box
        r.setValue("application/octet-stream", forHTTPHeaderField: "Content-Type")
        // pri prvom pokuse sa iPhone opýta na prístup k miestnej sieti – preto viac pokusov
        for attempt in 0..<3 {
            if let (_, resp) = try? await URLSession.shared.data(for: r) {
                return (resp as? HTTPURLResponse)?.statusCode == 200 ? "Apple TV je prihlásená." : "Apple TV prihlásenie neprijala. Naskenujte kód znova."
            }
            if attempt < 2 { try? await Task.sleep(nanoseconds: 3_000_000_000) }
        }
        return "Apple TV neodpovedá. iPhone aj Apple TV musia byť v tej istej sieti a appka musí mať povolenú miestnu sieť."
    }
}
