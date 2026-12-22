import SwiftUI

/// Odoslanie scenára do TC Loggera v tomto iPhone (schéma tclogger://). Posiela sa iba program – dni a názvy scén, bez fotiek a textov.
@MainActor
enum TCLog {
    static var installed: Bool { URL(string: "tclogger://scenario").map { UIApplication.shared.canOpenURL($0) } ?? false }

    static func send(_ doc: DocInfo, _ lib: LibStore) async {
        guard let f = doc.file else { return }
        do {
            let data: Data
            do { data = try await lib.dav.get(f.path) } catch { guard let c = lib.dav.cached(f.path) else { throw error }; data = c }
            guard let o = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any], let url = url(o, title: doc.title) else { throw rdError("Scenár sa nepodarilo pripraviť.") }
            if !(await UIApplication.shared.open(url)) { lib.say("TC Logger sa nepodarilo otvoriť.") }
        } catch { lib.say(error.localizedDescription) }
    }

    /// tclogger://scenario?n=<názov>&d=<base64url(zlib(JSON))>
    static func url(_ o: [String: Any], title: String) -> URL? {
        let S = { (v: Any?) -> String in v as? String ?? "" }
        let days = ((o["days"] as? [[String: Any]]) ?? []).map { d -> [String: Any] in
            let blocks = ((d["blocks"] as? [[String: Any]]) ?? []).filter { ["scene", "tmz"].contains(S($0["type"])) }.map { b -> [String: Any] in
                var x: [String: Any] = ["id": S(b["id"]), "type": S(b["type"]), "title": S(b["title"]), "time": S(b["time"])]
                if !S(b["status"]).isEmpty { x["status"] = S(b["status"]) }
                return x
            }
            return ["id": S(d["id"]), "label": S(d["label"]), "title": S(d["title"]), "date": S(d["date"]), "blocks": blocks]
        }
        let id = S(o["id"])
        // druh „log“: keby sa súbor vrátil do Rundownu, ostane samostatným logom a scenár neprepíše
        let lean: [String: Any] = ["format": "rundown-companion", "version": 1, "id": id, "kind": "log", "link": ["id": id, "title": title], "show": S(o["show"]), "title": title, "days": days]
        guard let j = try? JSONSerialization.data(withJSONObject: lean), let z = try? (j as NSData).compressed(using: .zlib) else { return nil }
        let b = (z as Data).base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
        var c = URLComponents()
        c.scheme = "tclogger"; c.host = "scenario"
        c.queryItems = [URLQueryItem(name: "n", value: title), URLQueryItem(name: "d", value: b)]
        return c.url
    }
}

struct TCLogButton: View {
    @EnvironmentObject var lib: LibStore
    let doc: DocInfo
    var body: some View { Button { Task { await TCLog.send(doc, lib) } } label: { Label("Poslať do TC Loggera", systemImage: "timer") } }
}
