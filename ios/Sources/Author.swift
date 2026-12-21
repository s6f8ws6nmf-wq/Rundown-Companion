import SwiftUI

/// Čítanie a zápis JSON súboru dokumentu (scenár, prezentácia) cez WebDAV; pri zápise sa nastaví čas zmeny `m`, aby Mac vedel zlúčiť.
enum DocIO {
    static func dict(_ dav: Dav, _ path: String) async throws -> [String: Any] {
        let d = try await dav.get(path)
        guard let o = try JSONSerialization.jsonObject(with: d) as? [String: Any] else { throw DavError.parse }
        return o
    }
    static func save(_ dav: Dav, _ path: String, _ o: [String: Any]) async throws {
        var x = o
        x["m"] = Int64(Date().timeIntervalSince1970 * 1000)
        try await dav.put(path, try JSONSerialization.data(withJSONObject: x))
    }
}

func rdError(_ s: String) -> NSError { NSError(domain: "rd", code: 0, userInfo: [NSLocalizedDescriptionKey: s]) }

/// Nástroje scenára: koncept, prepojená prezentácia, tvorba scenára cez Claude.
struct ScenarioHub: View {
    let dav: Dav
    let doc: DocInfo
    var body: some View {
        List {
            Section("Scenár") {
                NavigationLink { ScenarioLoader(dav: dav, doc: doc) } label: { Label("Čítať scenár", systemImage: "film") }
            }
            Section("Písanie") {
                NavigationLink { ConceptEditor(dav: dav, doc: doc) } label: { Label("Koncept", systemImage: "lightbulb") }
                NavigationLink { PresLinkView(dav: dav, doc: doc) } label: { Label("Prezentácia", systemImage: "photo") }
                NavigationLink { AIGenView(dav: dav, doc: doc) } label: { Label("Vytvoriť scenár cez Claude", systemImage: "sparkles") }
            }
        }
        .navigationTitle(doc.title)
        .navigationBarTitleDisplayMode(.inline)
    }
}

// MARK: - Koncept

struct ConceptSec: Identifiable {
    var id: String
    var title: String
    var text: String
    var kind: String
    var raw: [String: Any]
}

struct ConceptEditor: View {
    let dav: Dav
    let doc: DocInfo
    @State private var secs: [ConceptSec] = []
    @State private var loaded = false
    @State private var busy = false
    @State private var msg = ""
    @State private var err = ""

    var body: some View {
        Group {
            if !err.isEmpty { Text(err).foregroundColor(.red).padding() }
            else if !loaded { ProgressView("Načítavam…") }
            else {
                List {
                    ForEach($secs) { $s in
                        Section {
                            if s.kind.isEmpty {
                                TextField("Názov poľa", text: $s.title).font(.headline)
                                TextEditor(text: $s.text).frame(minHeight: 140)
                            } else {
                                Text(s.title.isEmpty ? s.kind : s.title).font(.headline)
                                Text("Toto pole sa upravuje v appke na Macu.").font(.footnote).foregroundColor(.secondary)
                            }
                        } footer: {
                            if s.kind.isEmpty { Text("Každý riadok je odrážka, odsadenie dvoma medzerami vytvorí podbodku.") }
                        }
                    }
                    .onDelete { at in removeSecs(at) }
                    Section {
                        Button { secs.append(ConceptSec(id: "k" + String(UUID().uuidString.prefix(8)).lowercased(), title: "", text: "", kind: "", raw: [:])) } label: { Label("Pridať pole", systemImage: "plus") }
                        if !msg.isEmpty { Text(msg).font(.footnote).foregroundColor(.secondary) }
                    }
                }
            }
        }
        .navigationTitle("Koncept")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .navigationBarTrailing) {
                Button(busy ? "Ukladám…" : "Uložiť") { Task { await save() } }.disabled(busy || !loaded)
            }
        }
        .task { await load() }
    }

    private func removeSecs(_ at: IndexSet) {
        var ok = IndexSet()
        for i in at where secs[i].kind.isEmpty { ok.insert(i) }
        secs.remove(atOffsets: ok)
    }

    private func load() async {
        do {
            guard let f = doc.file else { throw DavError.parse }
            let o = try await DocIO.dict(dav, f.path)
            let c = o["concept"] as? [String: Any]
            let list = (c?["sections"] as? [[String: Any]]) ?? []
            secs = list.map { (s: [String: Any]) -> ConceptSec in
                let items = (s["items"] as? [[String: Any]]) ?? []
                let lines = items.map { (i: [String: Any]) -> String in
                    let lvl = max(0, min(3, i["lvl"] as? Int ?? 0))
                    return String(repeating: "  ", count: lvl) + plain(i["text"] as? String ?? "")
                }
                return ConceptSec(id: s["id"] as? String ?? UUID().uuidString, title: s["title"] as? String ?? "", text: lines.joined(separator: "\n"), kind: s["kind"] as? String ?? "", raw: s)
            }
            loaded = true
        } catch { err = error.localizedDescription }
    }

    private func save() async {
        busy = true; msg = ""
        defer { busy = false }
        do {
            guard let f = doc.file else { throw DavError.parse }
            var o = try await DocIO.dict(dav, f.path)           // najnovší súbor – prepíše sa iba koncept
            var sections: [[String: Any]] = []
            for s in secs {
                if !s.kind.isEmpty { sections.append(s.raw); continue }
                var items: [[String: Any]] = []
                for line in s.text.components(separatedBy: "\n") {
                    var t = line.trimmingCharacters(in: .whitespaces)
                    if t.isEmpty { continue }
                    var lead = 0
                    for ch in line { if ch == " " { lead += 1 } else if ch == "\t" { lead += 2 } else { break } }
                    if t.hasPrefix("- ") || t.hasPrefix("• ") { t = String(t.dropFirst(2)) }
                    items.append(["id": "i" + String(UUID().uuidString.prefix(8)).lowercased(), "text": t, "lvl": min(3, lead / 2)])
                }
                var n = s.raw
                n["id"] = s.id; n["title"] = s.title; n["items"] = items
                if n["photos"] == nil { n["photos"] = [Any]() }
                sections.append(n)
            }
            var c = (o["concept"] as? [String: Any]) ?? [:]
            c["sections"] = sections
            c["m"] = Int64(Date().timeIntervalSince1970 * 1000)
            o["concept"] = c
            try await DocIO.save(dav, f.path, o)
            msg = "Koncept je uložený."
        } catch { msg = error.localizedDescription }
    }
}

// MARK: - Prepojená prezentácia

struct PresLinkView: View {
    let dav: Dav
    let doc: DocInfo
    @EnvironmentObject var lib: LibStore
    @State private var scenId = ""
    @State private var scenTitle = ""
    @State private var linked: [String: String] = [:]
    @State private var loaded = false
    @State private var busy = false
    @State private var msg = ""

    var body: some View {
        List {
            Section(footer: Text("Prezentácia a scenár spolu zdieľajú názov a postavy. Prepojenie sa prejaví aj v appke na Macu.")) {
                let pres = lib.docs("pres")
                if pres.isEmpty { Text("V tejto knižnici nie je prezentácia.").foregroundColor(.secondary) }
                ForEach(pres) { p in
                    Button { Task { await toggle(p) } } label: {
                        HStack {
                            Label(p.title, systemImage: "photo").foregroundColor(.primary)
                            Spacer(minLength: 0)
                            if !scenId.isEmpty && linked[p.id] == scenId { Image(systemName: "checkmark.circle.fill").foregroundColor(.accentColor) }
                            else if let l = linked[p.id], !l.isEmpty { Text("iný scenár").font(.footnote).foregroundColor(.secondary) }
                        }
                    }
                    .disabled(busy || !loaded)
                }
            }
            if !msg.isEmpty { Section { Text(msg).font(.footnote).foregroundColor(.secondary) } }
        }
        .navigationTitle("Prezentácia")
        .navigationBarTitleDisplayMode(.inline)
        .task { await load() }
    }

    private func load() async {
        if let f = doc.file, let o = try? await DocIO.dict(dav, f.path) {
            scenId = o["id"] as? String ?? ""
            scenTitle = o["title"] as? String ?? doc.title
        }
        for p in lib.docs("pres") {
            guard let f = p.file else { continue }
            let o = try? await DocIO.dict(dav, f.path)
            linked[p.id] = ((o?["link"] as? [String: Any])?["id"] as? String) ?? ""
        }
        loaded = true
    }

    private func toggle(_ p: DocInfo) async {
        guard let f = p.file, !scenId.isEmpty else { return }
        busy = true
        defer { busy = false }
        do {
            var o = try await DocIO.dict(dav, f.path)
            if linked[p.id] == scenId {
                o.removeValue(forKey: "link")
                try await DocIO.save(dav, f.path, o)
                linked[p.id] = ""
                msg = "Prepojenie zrušené."
            } else {
                o["link"] = ["id": scenId, "title": scenTitle]
                try await DocIO.save(dav, f.path, o)
                linked[p.id] = scenId
                msg = "Prezentácia je prepojená so scenárom."
            }
        } catch { msg = error.localizedDescription }
    }
}

// MARK: - Scenár cez Claude

struct AIGenView: View {
    let dav: Dav
    let doc: DocInfo
    @EnvironmentObject var lib: LibStore
    @AppStorage("claude.model") private var model = "claude-sonnet-5-5"
    @State private var hasKey = !ClaudeAI.key.isEmpty
    @State private var keyField = ""
    @State private var est: [String] = []
    @State private var status = ""
    @State private var running = false
    @State private var confirm = false
    @State private var spent = 0.0
    @State private var scenId = ""

    private struct Prep { let prompt: String; let proj: String; let file: String }

    var body: some View {
        List {
            Section(header: Text("Claude"), footer: Text("Kľúč je uložený iba v Kľúčenke tohto iPhonu a odosiela sa len do Anthropic.")) {
                if hasKey {
                    Picker("Model", selection: $model) { ForEach(ClaudeAI.models) { m in Text(m.name).tag(m.id) } }
                    Button("Zmeniť API kľúč") { hasKey = false }
                } else {
                    SecureField("API kľúč (sk-ant-…)", text: $keyField).textInputAutocapitalization(.never).autocorrectionDisabled()
                    Button("Uložiť kľúč") { ClaudeAI.setKey(keyField); keyField = ""; hasKey = !ClaudeAI.key.isEmpty }.disabled(keyField.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
            Section(header: Text("Odhad ceny jedného vygenerovania")) {
                if est.isEmpty { Text("Počítam…").foregroundColor(.secondary) }
                ForEach(est, id: \.self) { Text($0).font(.footnote) }
                Text("Čítajú sa nastavenia modulu AI z Macu (ai.json knižnice), koncept, postavy, mustra a staršie scenáre knižnice.").font(.caption).foregroundColor(.secondary)
            }
            Section {
                Button { Task { await ask() } } label: { Label("Vygenerovať scenár", systemImage: "sparkles") }.disabled(running || !hasKey)
                if running { ProgressView(status) } else if !status.isEmpty { Text(status).font(.footnote) }
            }
            Section("Spotreba tohto scenára") {
                Text(ClaudeAI.money(spent))
                if let u = URL(string: "https://platform.claude.com/settings/billing") { Link("Kredity (stránka Claude)", destination: u) }
            }
        }
        .navigationTitle("Claude")
        .navigationBarTitleDisplayMode(.inline)
        .confirmationDialog("Scenár už má obsah – nahradí sa vygenerovaným. Pokračovať?", isPresented: $confirm, titleVisibility: .visible) {
            Button("Nahradiť", role: .destructive) { Task { await generate() } }
            Button("Zrušiť", role: .cancel) {}
        }
        .task { await estimate() }
    }

    private func prepare() async throws -> Prep {
        guard RDJS.shared.ready else { throw rdError("Modul scenára sa nenačítal. \(RDJS.shared.lastError)") }
        guard let f = doc.file, let l = lib.lib else { throw DavError.parse }
        let proj = String(decoding: try await dav.get(f.path), as: UTF8.self)
        let me = (try? JSONSerialization.jsonObject(with: Data(proj.utf8))) as? [String: Any]
        scenId = me?["id"] as? String ?? ""
        spent = ClaudeAI.used(scenId)
        let ai = (try? await DocIO.dict(dav, l.path + "/ai.json")) ?? [:]
        let mustra = try? await DocIO.dict(dav, l.path + "/mustra.json")
        var archive: [String] = []
        if (ai["arch"] as? Bool) != false {
            let want = (ai["archN"] as? String) == "last" ? max(1, ai["archCount"] as? Int ?? 3) : 8
            let others = lib.docs("scen").filter { $0.id != doc.id && $0.file != nil }
                .sorted { ($0.file?.modified ?? .distantPast) > ($1.file?.modified ?? .distantPast) }
            for d in others.prefix(min(want, 10)) {
                if let f2 = d.file, let t = try? await dav.get(f2.path) { archive.append(String(decoding: t, as: UTF8.self)) }
            }
        }
        var pres = ""
        if (ai["pres"] as? Bool) != false && !scenId.isEmpty {
            for p in lib.docs("pres") {
                guard let pf = p.file, let t = try? await dav.get(pf.path),
                      let o = (try? JSONSerialization.jsonObject(with: t)) as? [String: Any],
                      ((o["link"] as? [String: Any])?["id"] as? String) == scenId else { continue }
                pres = RDJS.shared.call("rdPresText", [String(decoding: t, as: UTF8.self)]) ?? ""
                break
            }
        }
        var inp: [String: Any] = ["proj": proj, "ai": ai, "archive": archive, "pres": pres]
        if let m = mustra { inp["mustra"] = m }
        let data = try JSONSerialization.data(withJSONObject: inp)
        guard let prompt = RDJS.shared.call("rdPrompt", [String(decoding: data, as: UTF8.self)]) else { throw rdError("Zadanie sa nepodarilo zostaviť. \(RDJS.shared.lastError)") }
        return Prep(prompt: prompt, proj: proj, file: f.path)
    }

    private func estimate() async {
        do {
            let p = try await prepare()
            let inp = Int(Double(p.prompt.count) / 2.6)
            est = ClaudeAI.models.map { "\($0.name.components(separatedBy: " – ")[0]): ≈ " + ClaudeAI.money(ClaudeAI.price(model: $0.id, inp: inp, out: 12000)) }
        } catch { est = [error.localizedDescription] }
    }

    private func ask() async {
        guard let f = doc.file, let t = try? await dav.get(f.path) else { await generate(); return }
        if RDJS.shared.call("rdEmpty", [String(decoding: t, as: UTF8.self)]) == "false" { confirm = true } else { await generate() }
    }

    private func generate() async {
        running = true
        defer { running = false }
        do {
            status = "Pripravujem podklady…"
            let p = try await prepare()
            status = "Claude píše scenár… (môže to trvať aj niekoľko minút, nechajte appku otvorenú)"
            let r = try await ClaudeAI.call(system: "Si scenárista reality TV. Odpovedáš IBA textom vo formáte RUNDOWN COMPANION, bez úvodu a bez vysvetlenia.", user: p.prompt, model: model)
            guard let out = RDJS.shared.call("rdApply", [r.text, p.proj]),
                  let o = (try? JSONSerialization.jsonObject(with: Data(out.utf8))) as? [String: Any] else { throw rdError("Odpoveď Claude sa nepodarilo spracovať.") }
            if let e = o["error"] as? String { throw rdError(e) }
            guard let text = o["text"] as? String else { throw rdError("Odpoveď Claude nie je scenár.") }
            try await dav.put(p.file, Data(text.utf8))
            let cost = ClaudeAI.price(model: model, inp: r.inp, out: r.out)
            ClaudeAI.addUsed(scenId, cost)
            spent = ClaudeAI.used(scenId)
            status = "Scenár je vložený (dni: \(o["days"] as? Int ?? 0), bloky: \(o["blocks"] as? Int ?? 0)). Cena ≈ " + ClaudeAI.money(cost) + ". Otvorte scenár cez Čítať scenár."
        } catch { status = error.localizedDescription }
    }
}
