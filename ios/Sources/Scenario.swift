import SwiftUI

func plain(_ html: String) -> String {
    var s = html
    for (a, b) in [("</div>", "\n"), ("</p>", "\n"), ("<br>", "\n"), ("<br/>", "\n"), ("</li>", "\n"), ("<li>", "• ")] { s = s.replacingOccurrences(of: a, with: b) }
    s = s.replacingOccurrences(of: "<[^>]+>", with: "", options: .regularExpression)
    for (a, b) in [("&nbsp;", " "), ("&amp;", "&"), ("&lt;", "<"), ("&gt;", ">"), ("&quot;", "\""), ("&#39;", "'")] { s = s.replacingOccurrences(of: a, with: b) }
    return s.trimmingCharacters(in: .whitespacesAndNewlines)
}

func imageFrom(dataURL: String?) -> UIImage? {
    guard let s = dataURL, let r = s.range(of: "base64,"), let d = Data(base64Encoded: String(s[r.upperBound...])) else { return nil }
    return UIImage(data: d)
}

struct Person: Identifiable {
    let id: String; let name: String; let role: String; let age: String
    let desc: String; let phone: String; let email: String; let photo: UIImage?
    let host: Bool; let minor: Bool
}

struct Line: Identifiable {
    let id = UUID()
    let head: String
    let body: String
    let people: String
    let kind: String          // scene | other
    let image: UIImage?
    var props = ""            // rekvizity
    var pp = ""               // product placement
    var note = ""             // produkčná poznámka
}

struct DayData: Identifiable {
    let id = UUID()
    let title: String
    let lines: [Line]
}

struct Scenario {
    var title = ""
    var show = ""
    var days: [DayData] = []
    var people: [Person] = []
    var header: [(String, String)] = []
}

func parseScenario(_ data: Data) -> Scenario? {
    guard let o = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else { return nil }
    var sc = Scenario()
    sc.title = o["title"] as? String ?? ""
    sc.show = o["show"] as? String ?? ""
    let ppl = (o["people"] as? [[String: Any]]) ?? []
    var names: [String: String] = [:]
    for q in ppl {
        let id = q["id"] as? String ?? UUID().uuidString
        let name = q["name"] as? String ?? ""
        names[id] = name
        sc.people.append(Person(id: id, name: name, role: q["role"] as? String ?? "", age: "\(q["age"] ?? "")".replacingOccurrences(of: "<nil>", with: ""),
                                desc: plain(q["desc"] as? String ?? ""), phone: q["phone"] as? String ?? "", email: q["email"] as? String ?? "",
                                photo: imageFrom(dataURL: q["photo"] as? String), host: q["host"] as? Bool ?? false, minor: q["minor"] as? Bool ?? false))
    }
    for r in (o["header"] as? [[String: Any]]) ?? [] {
        let l = r["label"] as? String ?? "", v = plain(r["value"] as? String ?? "")
        if !l.isEmpty || !v.isEmpty { sc.header.append((l, v)) }
    }
    for d in (o["days"] as? [[String: Any]]) ?? [] {
        var lines: [Line] = []
        for b in (d["blocks"] as? [[String: Any]]) ?? [] {
            let type = b["type"] as? String ?? "scene"
            let time = b["time"] as? String ?? ""
            let title = b["title"] as? String ?? ""
            var head = [time, title].filter { !$0.isEmpty }.joined(separator: "  ")
            if type == "tmz" { head = "PLAYOUT  " + head }
            var parts: [String] = []
            if let loc = b["location"] as? String, !loc.isEmpty { parts.append("Miesto: " + loc) }
            if let g = b["goal"] as? String, !g.isEmpty { parts.append("Cieľ: " + plain(g)) }
            if let t = b["text"] as? String, !plain(t).isEmpty { parts.append(plain(t)) }
            for f in (b["fields"] as? [[String: Any]]) ?? [] {
                let t = plain(f["text"] as? String ?? "")
                if !t.isEmpty { parts.append((f["label"] as? String ?? "") + ": " + t) }
            }
            let noteTxt = plain(b["note"] as? String ?? ""), propsTxt = plain(b["props"] as? String ?? ""), ppTxt = plain(b["pp"] as? String ?? "")
            if !noteTxt.isEmpty { parts.append("Poznámka: " + noteTxt) }
            if !propsTxt.isEmpty { parts.append("Rekvizity: " + propsTxt) }
            if !ppTxt.isEmpty { parts.append("PP: " + ppTxt) }
            if let t = b["notes"] as? String, !plain(t).isEmpty { parts.append(plain(t)) }
            let who = ((b["people"] as? [String]) ?? []).compactMap { names[$0] }.filter { !$0.isEmpty }.joined(separator: ", ")
            var img: UIImage?
            if let m = (b["media"] as? [[String: Any]])?.first { img = imageFrom(dataURL: m["thumb"] as? String) }
            if head.isEmpty && parts.isEmpty { continue }
            lines.append(Line(head: head, body: parts.joined(separator: "\n"), people: who, kind: type, image: img, props: propsTxt, pp: ppTxt, note: noteTxt))
        }
        let label = d["label"] as? String ?? "DEŇ"
        let t = d["title"] as? String ?? ""
        let date = d["date"] as? String ?? ""
        sc.days.append(DayData(title: [label, t, date].filter { !$0.isEmpty }.joined(separator: " – "), lines: lines))
    }
    return sc
}

struct ScenarioLoader: View {
    let dav: Dav
    let doc: DocInfo
    var body: some View {
        Loading(cached: { doc.file.flatMap { dav.cached($0.path) }.flatMap { parseScenario($0) } }, load: { () async throws -> Scenario in
            guard let f = doc.file, let sc = parseScenario(try await dav.get(f.path)) else { throw DavError.parse }
            return sc
        }) { sc in ScenarioHome(sc: sc, title: doc.title) }
    }
}

/// Scenár: úvod, dni, postavy a výpisy v jednom jednoduchom zozname.
struct ScenarioHome: View {
    let sc: Scenario
    let title: String
    var body: some View {
        GlassList {
            if !sc.header.isEmpty {
                NavigationLink { IntroView(rows: sc.header) } label: { Label("Úvod", systemImage: "doc.text") }
            }
            Section("Dni nakrúcania") {
                if sc.days.isEmpty { Text("Scenár nemá dni.").foregroundColor(.secondary) }
                ForEach(Array(sc.days.enumerated()), id: \.offset) { _, d in
                    NavigationLink { DayView(day: d) } label: { Label(d.title, systemImage: "film") }
                }
            }
            Section("Produkcia") {
                if !sc.people.isEmpty {
                    NavigationLink { PeopleView(people: sc.people) } label: { Label("Postavy (\(sc.people.count))", systemImage: "person.2") }
                }
                NavigationLink { ListsView(sc: sc) } label: { Label("Výpisy a poznámky", systemImage: "list.bullet.clipboard") }
            }
        }
        .navigationTitle(title)
        .navigationBarTitleDisplayMode(.inline)
    }
}

struct IntroView: View {
    let rows: [(String, String)]
    var body: some View {
        GlassList {
            ForEach(Array(rows.enumerated()), id: \.offset) { _, r in
                VStack(alignment: .leading, spacing: 3) {
                    Text(r.0).font(.footnote).foregroundColor(.secondary)
                    Text(r.1).font(.body)
                }
                .padding(.vertical, 2)
            }
        }
        .navigationTitle("Úvod")
        .navigationBarTitleDisplayMode(.inline)
    }
}

struct ListEntry: Identifiable {
    let id = UUID()
    let text: String
    let where_: String
}

/// Rekvizity, product placement a poznámky scén – zo všetkých dní.
struct ListsView: View {
    let sc: Scenario
    func entries(_ pick: (Line) -> String) -> [ListEntry] {
        var out: [ListEntry] = []
        for d in sc.days {
            for l in d.lines {
                let t = pick(l)
                if t.isEmpty { continue }
                out.append(ListEntry(text: t, where_: d.title + (l.head.isEmpty ? "" : " · " + l.head)))
            }
        }
        return out
    }
    var body: some View {
        let props = entries { $0.props }, pp = entries { $0.pp }, notes = entries { $0.note }
        GlassList {
            if props.isEmpty && pp.isEmpty && notes.isEmpty { Text("Scenár nemá rekvizity, PP ani poznámky.").foregroundColor(.secondary) }
            if !props.isEmpty { Section("Rekvizity") { ForEach(props) { e in item(e) } } }
            if !pp.isEmpty { Section("Product placement (PP)") { ForEach(pp) { e in item(e) } } }
            if !notes.isEmpty { Section("Produkčné poznámky") { ForEach(notes) { e in item(e) } } }
        }
        .navigationTitle("Výpisy a poznámky")
        .navigationBarTitleDisplayMode(.inline)
    }
    func item(_ e: ListEntry) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(e.text).font(.body)
            Text(e.where_).font(.footnote).foregroundColor(.secondary)
        }
        .padding(.vertical, 2)
    }
}

struct DayView: View {
    let day: DayData
    var body: some View {
        ScrollView {
            LazyVStack(alignment: .leading, spacing: 12) {
                ForEach(day.lines) { l in
                    VStack(alignment: .leading, spacing: 8) {
                        if let im = l.image {
                            Image(uiImage: im).resizable().scaledToFill().frame(maxWidth: .infinity).frame(height: 170).clipped().cornerRadius(10)
                        }
                        Text(l.head).font(.headline).foregroundColor(l.kind == "scene" ? .primary : .orange)
                        if !l.people.isEmpty { Text("Postavy: " + l.people).font(.footnote).foregroundColor(.secondary) }
                        if !l.body.isEmpty { Text(l.body).font(.body) }
                    }
                    .padding(14)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .glass(16)
                }
            }
            .padding(16)
        }
        .background(GlassBackdrop())
        .navigationTitle(day.title)
        .navigationBarTitleDisplayMode(.inline)
    }
}

struct PeopleView: View {
    let people: [Person]
    var body: some View {
        GlassList {
            ForEach(people) { p in
                HStack(alignment: .top, spacing: 14) {
                    Group {
                        if let im = p.photo { Image(uiImage: im).resizable().scaledToFill() }
                        else { Image(systemName: "person.fill").resizable().scaledToFit().padding(18).foregroundColor(.gray) }
                    }
                    .frame(width: 72, height: 88).background(Color.gray.opacity(0.2)).clipped().cornerRadius(10)
                    VStack(alignment: .leading, spacing: 4) {
                        Text(p.name + (p.age.isEmpty ? "" : ", " + p.age)).font(.headline)
                        if !p.role.isEmpty { Text(p.role).font(.subheadline).foregroundColor(.secondary) }
                        if !p.phone.isEmpty || !p.email.isEmpty { Text([p.phone, p.email].filter { !$0.isEmpty }.joined(separator: "  ")).font(.footnote) }
                        if !p.desc.isEmpty { Text(p.desc).font(.footnote) }
                    }
                }
                .padding(.vertical, 4)
            }
        }
        .navigationTitle("Postavy")
        .navigationBarTitleDisplayMode(.inline)
    }
}
