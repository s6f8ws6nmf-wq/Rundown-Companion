import SwiftUI

/// Prekrytý kalendár (aj z inej knižnice) – iba na čítanie.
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

/// Otvorený kalendár: čítanie, úpravy (rovnaké pravidlá ako na Macu – RDPlan v JavaScriptCore), zápis do cloudu a prekryté kalendáre.
/// Zmena sa ukáže hneď. Pred zápisom sa vždy načíta aktuálny súbor a úprava sa urobí naň, takže sa neprepíše to, čo medzitým zmenil Mac.
@MainActor
final class PlanStore: ObservableObject {
    let dav: Dav
    let path: String
    @Published private(set) var own: PlanData?            // tento kalendár
    @Published private(set) var shown: PlanData?          // + prekryté
    @Published private(set) var err = ""
    @Published private(set) var toast = ""
    @Published private(set) var canUndo = false
    private var text = ""
    private var overs: [(ref: OverRef, text: String)] = []
    private var queue: Task<Void, Never>?
    private var pending = 0
    private var undoOp: [String: Any]?
    private var toastNo = 0

    init(dav: Dav, path: String) { self.dav = dav; self.path = path }

    func load() async {
        if text.isEmpty, let d = dav.cached(path) { use(String(decoding: d, as: UTF8.self)) }
        do {
            let s = String(decoding: try await dav.get(path), as: UTF8.self)
            if pending == 0 && s != text { use(s) }
            if own == nil { err = "Kalendár sa nepodarilo prečítať." }
        } catch { if own == nil && !Task.isCancelled { err = error.localizedDescription } }
        await loadOvers()
    }

    private func use(_ s: String) {
        guard let p = parsePlan(Data(s.utf8)) else { return }
        text = s; own = p; err = ""
        merge()
    }

    // MARK: prekryté kalendáre

    func loadOvers() async {
        let want = OverRef.saved.filter { $0.path != path }
        overs = want.compactMap { r in dav.cached(r.path).map { (r, String(decoding: $0, as: UTF8.self)) } }
        merge()
        var fresh: [(ref: OverRef, text: String)] = []
        for r in want {
            if let d = try? await dav.get(r.path) { fresh.append((r, String(decoding: d, as: UTF8.self))) }
            else if let o = overs.first(where: { $0.ref == r }) { fresh.append(o) }
        }
        if Task.isCancelled { return }
        overs = fresh
        merge()
    }

    private func merge() {
        guard var p = own else { return }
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
        p.index()
        shown = p
    }

    // MARK: úpravy

    /// Urobí úpravu; vráti porušené podmienky (prázdne = hotovo). `force` = urobiť aj tak.
    @discardableResult
    func run(_ op: [String: Any], done: String, force: Bool = false) -> [String] {
        var o = op; o["force"] = force
        let r = compute(text, o)
        if let e = r["error"] as? String { say(e); return [] }
        if let p = r["problems"] as? [String], !p.isEmpty { return p }
        guard let out = r["text"] as? String else { return [] }
        let base = text
        undoOp = ((try? JSONSerialization.jsonObject(with: Data(base.utf8))) as? [String: Any])?["plan"].map { p -> [String: Any] in ["op": "restore", "plan": p] }
        use(out)
        let soft = (r["soft"] as? [String])?.first
        say(soft.map { "Pozor: " + $0 } ?? done, undo: op["op"] as? String != "restore")
        o["force"] = true
        pending += 1
        let before = queue
        queue = Task { await before?.value; await write(o, base: base, local: out); pending -= 1 }
        return []
    }

    func undo() {
        guard let u = undoOp else { return }
        run(u, done: "Zmena je vrátená.")
        undoOp = nil
    }

    private func compute(_ t: String, _ op: [String: Any]) -> [String: Any] {
        guard let d = try? JSONSerialization.data(withJSONObject: op),
              let s = RDJS.shared.call("rdPlanEdit", [t, String(decoding: d, as: UTF8.self), String(UserDefaults.standard.integer(forKey: "planYear")), "[" + overs.map { $0.text }.joined(separator: ",") + "]"]),
              let r = (try? JSONSerialization.jsonObject(with: Data(s.utf8))) as? [String: Any] else { return ["error": "Úprava sa nepodarila. " + RDJS.shared.lastError] }
        return r
    }

    private func write(_ op: [String: Any], base: String, local: String) async {
        do {
            let now = String(decoding: try await dav.get(path), as: UTF8.self)
            var out = local
            if now != base {
                let r = compute(now, op)
                guard let t = r["text"] as? String else { throw rdError(r["error"] as? String ?? "Kalendár sa medzitým zmenil.") }
                out = t
            }
            try await dav.put(path, Data(out.utf8))
            if pending == 1 && out != text { use(out) }
        } catch {
            if pending == 1, let d = dav.cached(path) { use(String(decoding: d, as: UTF8.self)) }
            undoOp = nil
            say("Zmena sa neuložila: \(error.localizedDescription)")
        }
    }

    private func say(_ s: String, undo: Bool = false) {
        toast = s; canUndo = undo; toastNo += 1
        let n = toastNo
        Task { try? await Task.sleep(nanoseconds: 6_000_000_000); if n == toastNo { toast = "" } }
    }
}

struct PlanView: View {
    let doc: DocInfo
    @StateObject private var store: PlanStore
    init(dav: Dav, doc: DocInfo) {
        self.doc = doc
        _store = StateObject(wrappedValue: PlanStore(dav: dav, path: doc.file?.path ?? ""))
    }
    var body: some View {
        Group {
            if let p = store.shown, let own = store.own {
                PlanBody(plan: p, own: own, store: store, lib: doc.folder.path.split(separator: "/").dropLast().last.map(String.init) ?? "", id: own.docId.isEmpty ? doc.id : own.docId, name: doc.title)
            } else if !store.err.isEmpty { Text(store.err).foregroundColor(.red).padding() } else { ProgressView("Načítavam…") }
        }
        .task(id: doc.file?.etag ?? "") { await store.load() }
    }
}

/// Nová výroba alebo úprava výroby.
struct PlanProdForm: View {
    @ObservedObject var store: PlanStore
    let own: PlanData
    let prod: PlanProd?
    let lib: String
    @Environment(\.dismiss) private var dismiss
    @State private var name: String
    @State private var code: String
    @State private var place: String
    @State private var note: String
    @State private var team: String
    @State private var color: String
    @State private var date: Date
    @State private var days: Int
    @State private var lock: Bool
    @State private var problems: [String] = []
    @State private var del = false
    static let colors = ["#FFD966", "#9FC5E8", "#F4A6C8", "#B6D7A8", "#F9CB9C", "#B4A7D6", "#76D7C4", "#EA9999", "#A2C4C9", "#D5A6BD"]      // ako PALETTE v plan.js

    init(store: PlanStore, own: PlanData, prod: PlanProd?, day: Int, lib: String) {
        self.store = store; self.own = own; self.prod = prod; self.lib = lib
        let mine = prod.map { q in own.entries.filter { $0.prod == q.id && !$0.lbl.hasPrefix("+") } } ?? []
        _name = State(initialValue: prod?.name ?? "")
        _code = State(initialValue: prod?.code ?? String(format: "R%02d", own.prods.count + 1))
        _place = State(initialValue: prod?.place ?? "")
        _note = State(initialValue: prod?.note ?? "")
        _team = State(initialValue: prod?.team ?? "")
        _color = State(initialValue: prod?.color ?? Self.colors[own.prods.count % Self.colors.count])
        _date = State(initialValue: CalLink.date(mine.first.flatMap { Cal.parse($0.date) } ?? day))
        _days = State(initialValue: prod == nil ? 3 : max(1, mine.count))
        _lock = State(initialValue: prod?.lock ?? true)
    }

    var body: some View {
        GlassForm {
            Section {
                TextField("Názov výroby", text: $name)
                TextField("Kód", text: $code)
                TextField("Miesto", text: $place)
                if !own.teams.isEmpty {
                    Picker("Tím", selection: $team) {
                        Text("bez tímu").tag("")
                        ForEach(own.teams.sorted { $0.value < $1.value }, id: \.key) { t in Text(t.value).tag(t.key) }
                    }
                }
            }
            Section(footer: Text(lock ? "Presunutím jedného dňa sa posunie celá výroba." : "Každý deň sa dá presunúť samostatne.")) {
                DatePicker("Začiatok", selection: $date, displayedComponents: .date).environment(\.locale, Locale(identifier: "sk_SK"))
                Stepper("Počet dní: \(days)", value: $days, in: 1...60)
                if prod != nil { Toggle("Dni držia spolu", isOn: $lock) }
            }
            Section("Farba") {
                HStack(spacing: 8) {
                    ForEach(Self.colors.contains(color) ? Self.colors : [color] + Self.colors, id: \.self) { c in
                        Circle().fill(Color(hex: c)).frame(maxWidth: 26).frame(height: 26)
                            .overlay(Circle().stroke(Color.primary, lineWidth: c == color ? 2.5 : 0))
                            .contentShape(Rectangle()).onTapGesture { color = c }
                            .accessibilityAddTraits(.isButton)
                    }
                }
            }
            Section { TextField("Poznámka", text: $note, axis: .vertical) }
            if prod != nil { Section { Button("Zmazať výrobu", role: .destructive) { del = true } } }
        }
        .navigationTitle(prod == nil ? "Nová výroba" : "Úprava výroby")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .cancellationAction) { Button("Zrušiť") { dismiss() } }
            ToolbarItem(placement: .confirmationAction) { Button(prod == nil ? "Vytvoriť" : "Uložiť") { save(false) }.disabled(name.trimmingCharacters(in: .whitespaces).isEmpty) }
        }
        .alert("Porušuje to podmienky", isPresented: Binding(get: { !problems.isEmpty }, set: { if !$0 { problems = [] } })) {
            Button("Uložiť aj tak", role: .destructive) { save(true) }
            Button("Zrušiť", role: .cancel) {}
        } message: { Text(problems.joined(separator: "\n")) }
        .confirmationDialog("Zmazať výrobu „\(prod?.name ?? "")“ so všetkými dňami?", isPresented: $del, titleVisibility: .visible) {
            Button("Zmazať", role: .destructive) { if let q = prod { store.run(["op": "del", "all": q.id], done: "Výroba je zmazaná."); dismiss() } }
        }
    }

    private func save(_ force: Bool) {
        var op: [String: Any] = ["name": name.trimmingCharacters(in: .whitespaces), "code": code, "place": place, "note": note, "team": team, "color": color,
                                 "date": Cal.iso(CalLink.num(date, Calendar.current)), "days": days]
        if let q = prod { op["op"] = "edit"; op["id"] = q.id; op["lock"] = lock }
        else { op["op"] = "add"; op["id"] = "v" + UUID().uuidString.lowercased().prefix(8); op["lib"] = lib }
        let bad = store.run(op, done: prod == nil ? "Výroba je pridaná." : "Výroba je upravená.", force: force)
        if bad.isEmpty { dismiss() } else { DispatchQueue.main.async { problems = bad } }
    }
}

/// Výber kalendárov, ktoré sa ukážu cez otvorený kalendár – zo všetkých knižníc.
struct PlanOverView: View {
    let dav: Dav
    let current: String                 // cesta otvoreného kalendára
    let done: () -> Void
    @EnvironmentObject var lib: LibStore
    @Environment(\.dismiss) private var dismiss
    @State private var found: [OverRef] = []
    @State private var on = Set(OverRef.saved.map { $0.path })
    @State private var busy = true
    @State private var err = ""

    var body: some View {
        GlassList {
            Section(footer: Text("Dni z vybraných kalendárov uvidíte priesvitne v otvorenom kalendári. Nedajú sa v ňom meniť. Appka upozorní, keď je ten istý tím v jeden deň na dvoch miestach.")) {
                if busy { HStack(spacing: 10) { ProgressView(); Text("Hľadám kalendáre v knižniciach…").foregroundColor(.secondary) } }
                else if found.isEmpty { Text(err.isEmpty ? "V knižniciach nie je iný kalendár." : err).foregroundColor(.secondary) }
                ForEach(found) { r in
                    Toggle(isOn: Binding(get: { on.contains(r.path) }, set: { v in if v { on.insert(r.path) } else { on.remove(r.path) }; keep() })) {
                        VStack(alignment: .leading, spacing: 2) { Text(r.title); Text(r.lib).font(.footnote).foregroundColor(.secondary) }
                    }
                }
            }
        }
        .navigationTitle("Prekryť kalendáre")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Hotovo") { dismiss() } } }
        .task { await find() }
    }

    private func keep() {
        let old = OverRef.saved.filter { r in on.contains(r.path) && !found.contains(r) }      // vybrané, ktoré sa teraz nenašli (bez internetu)
        OverRef.saved = old + found.filter { on.contains($0.path) }
        done()
    }

    private func find() async {
        found = (dav.cache.json("plans", [OverRef].self) ?? []).filter { $0.path != current }
        busy = found.isEmpty
        var all: [OverRef] = [], bad = false
        for l in lib.libs {
            do { all += try await PlanOverView.plans(dav, l) } catch { bad = true; err = error.localizedDescription }
        }
        if Task.isCancelled { return }
        if !bad { dav.cache.putJSON("plans", all) }
        if !bad || !all.isEmpty { found = all.filter { $0.path != current } }
        busy = false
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
