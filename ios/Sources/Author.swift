import SwiftUI
import UIKit

/// Čítanie a zápis JSON súboru dokumentu (scenár, prezentácia) cez WebDAV; pri zápise sa nastaví čas zmeny `m`, aby Mac vedel zlúčiť.
enum DocIO {
    static func dict(_ dav: Dav, _ path: String) async throws -> [String: Any] {
        let d = try await dav.get(path)
        guard let o = try JSONSerialization.jsonObject(with: d) as? [String: Any] else { throw DavError.parse }
        return o
    }
    @discardableResult
    static func save(_ dav: Dav, _ path: String, _ o: [String: Any]) async throws -> Data {
        var x = o
        x["m"] = Int64(Date().timeIntervalSince1970 * 1000)
        let d = try JSONSerialization.data(withJSONObject: x)
        try await dav.put(path, d)
        return d
    }
}

func rdError(_ s: String) -> NSError { NSError(domain: "rd", code: 0, userInfo: [NSLocalizedDescriptionKey: s]) }

/// Nástroje scenára: koncept, prepojená prezentácia, tvorba scenára cez Claude.
struct ScenarioHub: View {
    let dav: Dav
    let doc: DocInfo
    var body: some View {
        GlassList {
            Section("Scenár") {
                NavigationLink { DocView(dav: dav, path: doc.file?.path ?? "", title: doc.title, kind: "scen", edit: true) } label: { Label("Otvoriť scenár", systemImage: "film") }
            }
            Section("Písanie") {
                NavigationLink { ConceptEditor(dav: dav, doc: doc) } label: { Label("Koncept", systemImage: "lightbulb") }
                NavigationLink { LinkView(doc: doc) } label: { Label("Prepojené dokumenty", systemImage: "link") }
                NavigationLink { AIGenView(dav: dav, doc: doc) } label: { Label("Vytvoriť scenár cez Claude", systemImage: "sparkles") }
            }
            if TCLog.installed {
                Section("Výroba") { TCLogButton(doc: doc) }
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
                GlassList {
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
                // nezmenené pole ostane presne tak (odrážky nesú spojenie textu s fotkou zo záložky Koncept)
                let was = ((s.raw["items"] as? [[String: Any]]) ?? []).map { String(repeating: "  ", count: max(0, min(3, $0["lvl"] as? Int ?? 0))) + plain($0["text"] as? String ?? "") }.joined(separator: "\n")
                if s.text == was && s.title == (s.raw["title"] as? String ?? "") && s.raw["items"] != nil { sections.append(s.raw); continue }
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

// MARK: - Scenár cez Claude

/// Stránky z odkazov v koncepte (podklad pre AI). Raz stiahnutá sa 10 minút nesťahuje znova.
@MainActor
enum WebPages {
    private static var cache: [String: (at: Date, html: String)] = [:]

    static func load(_ urls: [String]) async -> [[String: String]] {
        var out: [[String: String]] = []
        for u in urls {
            if let c = cache[u], Date().timeIntervalSince(c.at) < 600 { out.append(["url": u, "html": c.html]); continue }
            guard let url = URL(string: u) ?? u.addingPercentEncoding(withAllowedCharacters: .urlFragmentAllowed).flatMap(URL.init(string:)) else { out.append(["url": u, "html": ""]); continue }
            var r = URLRequest(url: url, timeoutInterval: 15)
            r.setValue("text/html,text/plain", forHTTPHeaderField: "Accept")
            var html = ""
            if let (d, resp) = try? await URLSession.shared.data(for: r), let h = resp as? HTTPURLResponse, h.statusCode == 200,
               (h.mimeType ?? "text/html").hasPrefix("text/") || (h.mimeType ?? "").contains("xhtml") {
                var enc = String.Encoding.utf8
                if let n = h.textEncodingName {
                    let cf = CFStringConvertIANACharSetNameToEncoding(n as CFString)
                    if cf != kCFStringEncodingInvalidId { enc = String.Encoding(rawValue: CFStringConvertEncodingToNSStringEncoding(cf)) }
                }
                html = String(data: d, encoding: enc) ?? String(data: d, encoding: .windowsCP1250) ?? ""
                if h.mimeType == "text/plain" { html = html.replacingOccurrences(of: "<", with: "&lt;") }
            }
            if !html.isEmpty { cache[u] = (Date(), html) }
            out.append(["url": u, "html": html])          // prázdne = neprečítané
        }
        return out
    }
}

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
    @State private var task = ""
    @State private var confirmPaste = false
    @State private var trNote = ""

    private struct Prep { let prompt: String; let proj: String; let file: String; let files: String; let missing: [[String: String]] }

    var body: some View {
        GlassList {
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
                if !trNote.isEmpty { Text(trNote).font(.footnote).foregroundColor(.secondary) }
            }
            Section(header: Text("Poslať do Claude appky"), footer: Text("Bez API kľúča: zadanie pošlite do appky Claude (alebo inej AI), odpoveď tam skopírujte a tu ju vložte.")) {
                if task.isEmpty { Text("Pripravujem zadanie…").foregroundColor(.secondary) }
                else {
                    ShareLink(item: task) { Label("Poslať zadanie", systemImage: "square.and.arrow.up") }
                    Button { UIPasteboard.general.string = task; status = "Zadanie je skopírované." } label: { Label("Skopírovať zadanie", systemImage: "doc.on.doc") }
                }
                Button { pasteAsk() } label: { Label("Vložiť odpoveď zo schránky", systemImage: "doc.on.clipboard") }.disabled(running)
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
        .confirmationDialog("Scenár už má obsah – nahradí sa vloženou odpoveďou. Pokračovať?", isPresented: $confirmPaste, titleVisibility: .visible) {
            Button("Nahradiť", role: .destructive) { Task { await paste() } }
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
        var pres = "", presRaw = ""
        if (ai["pres"] as? Bool) != false && !scenId.isEmpty {
            for p in lib.docs("pres") {
                guard let pf = p.file, let t = try? await dav.get(pf.path),
                      let o = (try? JSONSerialization.jsonObject(with: t)) as? [String: Any],
                      ((o["link"] as? [String: Any])?["id"] as? String) == scenId else { continue }
                presRaw = String(decoding: t, as: UTF8.self)
                break
            }
        }
        let trans = Transcripts.cache
        if !presRaw.isEmpty { pres = RDJS.shared.call("rdPresText", [presRaw, String(decoding: try JSONSerialization.data(withJSONObject: trans), as: UTF8.self)]) ?? "" }
        let aiText = String(decoding: (try? JSONSerialization.data(withJSONObject: ai)) ?? Data("{}".utf8), as: UTF8.self)
        let missingText = RDJS.shared.call("rdMissingTr", [proj, presRaw, aiText]) ?? "[]"
        let missing = ((try? JSONSerialization.jsonObject(with: Data(missingText.utf8))) as? [[String: String]] ?? []).filter { trans[$0["url"] ?? ""] == nil }
        var inp: [String: Any] = ["proj": proj, "ai": ai, "archive": archive, "pres": pres, "trans": trans]
        if let m = mustra { inp["mustra"] = m }
        let links = RDJS.shared.call("rdLinks", [String(decoding: try JSONSerialization.data(withJSONObject: inp), as: UTF8.self)])
        let urls = (links.flatMap { try? JSONSerialization.jsonObject(with: Data($0.utf8)) }) as? [String] ?? []
        inp["pages"] = await WebPages.load(urls)
        let data = try JSONSerialization.data(withJSONObject: inp)
        guard let prompt = RDJS.shared.call("rdPrompt", [String(decoding: data, as: UTF8.self)]) else { throw rdError("Zadanie sa nepodarilo zostaviť. \(RDJS.shared.lastError)") }
        let files = RDJS.shared.call("rdFiles", [String(decoding: data, as: UTF8.self)]) ?? ""
        return Prep(prompt: prompt, proj: proj, file: f.path, files: files, missing: missing)
    }

    /// Fotky (zmenšené na 1024 px) a PDF z konceptu ako časti správy pre Claude.
    private func blocks(_ files: String) -> [[String: Any]] {
        guard let o = (try? JSONSerialization.jsonObject(with: Data(files.utf8))) as? [String: Any] else { return [] }
        var out: [[String: Any]] = []
        for d in (o["docs"] as? [[String: Any]]) ?? [] {
            out.append(["type": "document", "title": d["name"] as? String ?? "prezentácia", "source": ["type": "base64", "media_type": "application/pdf", "data": d["data"] as? String ?? ""]])
        }
        for m in (o["images"] as? [[String: Any]]) ?? [] {
            guard let t = m["data"] as? String, let c = t.firstIndex(of: ","), let d = Data(base64Encoded: String(t[t.index(after: c)...])),
                  let jpg = UIImage(data: d)?.scaled(1024).jpegData(compressionQuality: 0.85) else { continue }
            out.append(["type": "text", "text": m["label"] as? String ?? "Fotka"])
            out.append(["type": "image", "source": ["type": "base64", "media_type": "image/jpeg", "data": jpg.base64EncodedString()]])
        }
        return out
    }

    /// Zadanie so všetkými podkladmi; chýbajúce prepisy videí sa najprv načítajú.
    private func prepared() async throws -> Prep {
        let p = try await prepare()
        if p.missing.isEmpty { return p }
        let errors = await Transcripts.fill(p.missing) { status = $0 }
        trNote = errors.isEmpty ? "" : "Bez prepisu: " + errors.joined(separator: "; ")
        return try await prepare()
    }

    private func estimate() async {
        do {
            running = true
            defer { running = false }
            let p = try await prepared()
            status = ""
            task = p.prompt
            let inp = Int(Double(p.prompt.count) / 2.6) + blocks(p.files).filter { $0["type"] as? String == "image" }.count * 1100
            est = ClaudeAI.models.map { "\($0.name.components(separatedBy: " – ")[0]): ≈ " + ClaudeAI.money(ClaudeAI.price(model: $0.id, inp: inp, out: 12000)) }
        } catch { est = [error.localizedDescription] }
    }

    private func ask() async {
        guard let f = doc.file, let t = try? await dav.get(f.path) else { await generate(); return }
        if RDJS.shared.call("rdEmpty", [String(decoding: t, as: UTF8.self)]) == "false" { confirm = true } else { await generate() }
    }

    private func pasteAsk() {
        guard let f = doc.file else { return }
        Task {
            if let t = try? await dav.get(f.path), RDJS.shared.call("rdEmpty", [String(decoding: t, as: UTF8.self)]) == "false" { confirmPaste = true } else { await paste() }
        }
    }

    private func paste() async {
        guard let f = doc.file, let s = UIPasteboard.general.string, !s.isEmpty else { status = "Schránka je prázdna."; return }
        running = true; status = "Vkladám…"
        defer { running = false }
        do {
            let proj = String(decoding: try await dav.get(f.path), as: UTF8.self)
            guard let out = RDJS.shared.call("rdApply", [s, proj]),
                  let o = (try? JSONSerialization.jsonObject(with: Data(out.utf8))) as? [String: Any] else { throw rdError("Odpoveď sa nepodarilo spracovať.") }
            if let e = o["error"] as? String { throw rdError(e) }
            guard let text = o["text"] as? String else { throw rdError("V schránke nie je scenár.") }
            try await dav.put(f.path, Data(text.utf8))
            status = "Scenár je vložený (dni: \(o["days"] as? Int ?? 0), bloky: \(o["blocks"] as? Int ?? 0))."
        } catch { status = error.localizedDescription }
    }

    private func generate() async {
        running = true
        defer { running = false }
        do {
            status = "Pripravujem podklady…"
            let p = try await prepared()
            status = "Claude píše scenár… (môže to trvať aj niekoľko minút, nechajte appku otvorenú)"
            let r = try await ClaudeAI.call(system: "Si scenárista reality TV. Odpovedáš IBA textom vo formáte RUNDOWN COMPANION, bez úvodu a bez vysvetlenia.", user: p.prompt, model: model, files: blocks(p.files))
            guard let out = RDJS.shared.call("rdApply", [r.text, p.proj]),
                  let o = (try? JSONSerialization.jsonObject(with: Data(out.utf8))) as? [String: Any] else { throw rdError("Odpoveď Claude sa nepodarilo spracovať.") }
            if let e = o["error"] as? String { throw rdError(e) }
            guard let text = o["text"] as? String else { throw rdError("Odpoveď Claude nie je scenár.") }
            try await dav.put(p.file, Data(text.utf8))
            let cost = ClaudeAI.price(model: model, inp: r.inp, out: r.out)
            ClaudeAI.addUsed(scenId, cost)
            spent = ClaudeAI.used(scenId)
            status = "Scenár je vložený (dni: \(o["days"] as? Int ?? 0), bloky: \(o["blocks"] as? Int ?? 0)). Cena ≈ " + ClaudeAI.money(cost) + ". Otvorte ho cez Otvoriť scenár."
        } catch { status = error.localizedDescription }
    }
}
