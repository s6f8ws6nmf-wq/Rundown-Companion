import SwiftUI

/// Prihlásenie do cloudu (server, meno, kľúč). Po spárovaní cez QR zostáva v Kľúčenke.
final class Store: ObservableObject {
    @Published var dav: Dav?

    init() {
        if let s = Keychain.load(account: "login"), let d = s.data(using: .utf8),
           let o = try? JSONSerialization.jsonObject(with: d) as? [String: String],
           let srv = o["server"], let u = o["user"], let k = o["key"], !srv.isEmpty, !u.isEmpty, !k.isEmpty {
            dav = Dav(server: srv, user: u, password: k)
        } else if let s = UserDefaults.standard.string(forKey: "rd.nc"), let d = s.data(using: .utf8),
                  let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any],
                  let srv = o["server"] as? String, let u = o["user"] as? String, let k = o["key"] as? String, !srv.isEmpty, !u.isEmpty, !k.isEmpty {
            // prihlásenie zo starej verzie appky – používateľ nemusí párovať znova
            save(server: srv, user: u, key: k)
            dav = Dav(server: srv, user: u, password: k)
        }
    }

    private func save(server: String, user: String, key: String) {
        if let d = try? JSONSerialization.data(withJSONObject: ["server": server, "user": user, "key": key]), let s = String(data: d, encoding: .utf8) {
            Keychain.save(s, account: "login")
        }
    }

    func login(server: String, user: String, key: String) {
        save(server: server, user: user, key: key)
        dav = Dav(server: server, user: user, password: key)
    }

    func logout() {
        Keychain.delete(account: "login")
        UserDefaults.standard.removeObject(forKey: "rd.nc")
        DiskCache.clearAll()
        dav = nil
    }
}

/// Ukáže hneď to, čo je v pamäti telefónu, a na pozadí načíta aktuálny stav.
struct Loading<T, Content: View>: View {
    var cached: (() -> T?)? = nil
    let load: () async throws -> T
    @ViewBuilder let content: (T) -> Content
    @State private var value: T?
    @State private var err = ""
    var body: some View {
        Group {
            if let v = value { content(v) }
            else if !err.isEmpty { Text(err).foregroundColor(.red).padding() }
            else { ProgressView("Načítavam…") }
        }
        .task {
            if value == nil, let c = cached { value = c() }
            do { value = try await load() } catch { if value == nil { err = error.localizedDescription } }
        }
    }
}
