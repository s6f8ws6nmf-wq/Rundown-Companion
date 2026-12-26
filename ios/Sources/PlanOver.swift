import Foundation

// Prekryté kalendáre – spoločné pre iPhone aj Apple TV.
struct OverRef: Codable, Hashable, Identifiable {
    let path: String
    let title: String
    let lib: String
    var id: String { path }
    static var saved: [OverRef] {
        get { (UserDefaults.standard.data(forKey: "planOver").flatMap { try? JSONDecoder().decode([OverRef].self, from: $0) }) ?? [] }
        set { UserDefaults.standard.set(try? JSONEncoder().encode(newValue), forKey: "planOver") }
    }
}

enum PlanOver {
    /// Pridá do kalendára `p` výroby prekrytých kalendárov (iba na čítanie).
    static func merge(_ p: inout PlanData, _ overs: [(ref: OverRef, text: String)]) {
        for (i, o) in overs.enumerated() {
            guard let x = parsePlan(Data(o.text.utf8)), x.docId.isEmpty || x.docId != p.docId else { continue }
            let pre = "ov\(i)|"
            for (k, v) in x.teams { p.teams[pre + k] = v }
            for q in x.prods {
                var n = PlanProd(id: pre + q.id, name: q.name, code: q.code, place: q.place, team: pre + q.team, color: q.color, start: q.start, prep: q.prep, days: q.days, ret: q.ret, wk: q.wk, lock: q.lock, manual: q.manual)
                n.libs = q.libs.isEmpty ? [o.ref.lib] : q.libs
                n.over = o.ref.lib + (o.ref.title.isEmpty ? "" : " › " + o.ref.title)
                p.prods.append(n)
            }
            p.entries += x.entries.map { PlanEntry(date: $0.date, prod: pre + $0.prod, lbl: $0.lbl) }
            p.stamp = p.stamp &* 31 &+ x.stamp
        }
    }

    /// Je to kalendár? Stačí začiatok súboru; ak je pred údajom o druhu veľké logo, prečíta sa celý (ostane v pamäti telefónu).
    nonisolated static func isPlan(_ dav: Dav, _ f: DavItem) async -> Bool {
        if dav.hasCurrent(f), let c = dav.cached(f.path) { return LibStore.read(folder: f, file: f, data: c).kind == "plan" }
        if let h = try? await dav.head(f.path) {
            if h.range(of: "\"kind\"\\s*:\\s*\"plan\"", options: .regularExpression) != nil { return true }
            if h.range(of: "\"kind\"\\s*:\\s*\"(scen|pres|dispo|log)\"", options: .regularExpression) != nil { return false }
        }
        guard let d = try? await dav.get(f) else { return false }
        return LibStore.read(folder: f, file: f, data: d).kind == "plan"
    }

    /// Kalendáre knižnice.
    nonisolated static func plans(_ dav: Dav, _ l: DavItem) async throws -> [OverRef] {
        let dirs = try await dav.list(l.path).filter { $0.isDir && !["ARCHIVE", "CASTING", "EXPORT"].contains($0.name.uppercased()) && !$0.name.hasPrefix(".") }
        return await withTaskGroup(of: OverRef?.self) { g in
            var next = 0, out: [OverRef] = []
            func add() {
                guard next < dirs.count else { return }
                let d = dirs[next]; next += 1
                g.addTask {
                    guard let f = try? await dav.list(d.path).first(where: { !$0.isDir && $0.name.lowercased().hasSuffix(".rundown") }) else { return nil }
                    return await isPlan(dav, f) ? OverRef(path: f.path, title: d.name, lib: l.name) : nil
                }
            }
            for _ in 0..<5 { add() }
            while let r = await g.next() { if let r = r { out.append(r) }; add() }
            return out.sorted { $0.title < $1.title }
        }
    }
}
