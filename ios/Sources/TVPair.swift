import UIKit

/// Prepojenie s Apple TV: QR kód z Apple TV (rundowntv://pair?ip=…&port=…&code=…) otvorí túto appku,
/// ktorá po potvrdení pošle do Apple TV v domácej sieti prihlásenie do cloudu uložené v nastaveniach (rd.nc).
final class AppDel: NSObject, UIApplicationDelegate {
    func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        if url.scheme == "rundowntv" { TVPair.handle(url); return true }
        if url.isFileURL { Workspace.openExternal(url); return true }
        return false
    }
}

enum TVPair {
    private static var last = ""

    static func handle(_ url: URL) {
        guard url.scheme == "rundowntv", let c = URLComponents(url: url, resolvingAgainstBaseURL: false) else { return }
        let q = Dictionary(uniqueKeysWithValues: (c.queryItems ?? []).compactMap { i in i.value.map { (i.name, $0) } })
        guard let ip = q["ip"], let port = q["port"], let code = q["code"] else { return }
        if last == code + ip { return }
        last = code + ip
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { ask(ip: ip, port: port, code: code) }
    }

    private static func nc() -> [String: Any]? {
        guard let s = UserDefaults.standard.string(forKey: "rd.nc"), let d = s.data(using: .utf8),
              let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any],
              let srv = o["server"] as? String, !srv.isEmpty, let u = o["user"] as? String, !u.isEmpty, let k = o["key"] as? String, !k.isEmpty else { return nil }
        return o
    }

    private static func top() -> UIViewController? {
        var v = UIApplication.shared.connectedScenes.compactMap { ($0 as? UIWindowScene)?.windows.first(where: { $0.isKeyWindow }) }.first?.rootViewController
        while let p = v?.presentedViewController { v = p }
        return v
    }

    private static func alert(_ title: String, _ msg: String, ok: String = "OK", action: (() -> Void)? = nil) {
        let a = UIAlertController(title: title, message: msg, preferredStyle: .alert)
        if action != nil { a.addAction(UIAlertAction(title: "Zrušiť", style: .cancel)) }
        a.addAction(UIAlertAction(title: ok, style: .default) { _ in action?() })
        top()?.present(a, animated: true)
    }

    private static func ask(ip: String, port: String, code: String) {
        guard let acc = nc() else {
            alert("Nie ste prihlásený do cloudu", "V Rundown Companion najprv nastavte cloud (Nastavenia › Cloud), potom QR kód naskenujte znova.")
            return
        }
        alert("Prepojiť Apple TV?", "Apple TV (\(ip)) dostane rovnaké prihlásenie do cloudu (\(acc["server"] as? String ?? "")) ako táto appka.", ok: "Prepojiť") {
            send(ip: ip, port: port, code: code, acc: acc)
        }
    }

    private static func send(ip: String, port: String, code: String, acc: [String: Any]) {
        guard let u = URL(string: "http://\(ip):\(port)/pair") else { return }
        var r = URLRequest(url: u)
        r.httpMethod = "POST"
        r.timeoutInterval = 15
        r.setValue("application/json", forHTTPHeaderField: "Content-Type")
        r.httpBody = try? JSONSerialization.data(withJSONObject: ["code": code, "server": acc["server"] ?? "", "user": acc["user"] ?? "", "key": acc["key"] ?? ""])
        URLSession.shared.dataTask(with: r) { _, resp, err in
            DispatchQueue.main.async {
                if let h = resp as? HTTPURLResponse, h.statusCode == 200 { alert("Hotovo", "Apple TV je prepojená s cloudom.") }
                else { alert("Nepodarilo sa prepojiť", "Skontrolujte, že iPhone a Apple TV sú v rovnakej Wi‑Fi sieti, a že Rundown môže používať lokálnu sieť (Nastavenia › Súkromie › Lokálna sieť). \(err?.localizedDescription ?? "")") }
            }
        }.resume()
    }
}
