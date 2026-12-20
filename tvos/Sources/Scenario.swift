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
        Loading(load: { () async throws -> Scenario in
            guard let f = doc.file, let sc = parseScenario(try await dav.get(f.path)) else { throw DavError.parse }
            return sc
        }) { sc in ScenarioSplit(sc: sc, title: doc.title) }
    }
}

enum ScenSel: Hashable { case intro, people, lists, day(Int) }

/// Scenár s bočným panelom: úvod, dni, postavy, výpisy a produkčné poznámky.
struct ScenarioSplit: View {
    let sc: Scenario
    let title: String
    @State private var sel: ScenSel = .day(0)

    func row(_ text: String, _ icon: String, _ v: ScenSel) -> some View {
        Button { sel = v } label: {
            HStack {
                Image(systemName: icon)
                Text(text).lineLimit(2)
                Spacer(minLength: 0)
                if sel == v { Image(systemName: "checkmark").foregroundColor(.accentColor) }
            }
        }
    }

    var body: some View {
        NavigationSplitView {
            List {
                Section(title) {
                    if !sc.header.isEmpty { row("Úvod", "doc.text", .intro) }
                    ForEach(Array(sc.days.enumerated()), id: \.offset) { i, d in row(d.title, "film", .day(i)) }
                }
                Section("Produkcia") {
                    if !sc.people.isEmpty { row("Postavy (\(sc.people.count))", "person.2", .people) }
                    row("Výpisy a poznámky", "list.bullet.clipboard", .lists)
                }
            }
        } detail: {
            switch sel {
            case .intro: IntroView(rows: sc.header)
            case .people: PeopleView(people: sc.people)
            case .lists: ListsView(sc: sc)
            case .day(let i): if i < sc.days.count { DayView(day: sc.days[i]) } else { Text("Scenár nemá dni.") }
            }
        }
    }
}

struct IntroView: View {
    let rows: [(String, String)]
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                ForEach(Array(rows.enumerated()), id: \.offset) { _, r in
                    VStack(alignment: .leading, spacing: 4) {
                        Text(r.0).font(.callout).foregroundColor(.secondary)
                        Text(r.1).font(.title3)
                    }
                    .padding(20).frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color.gray.opacity(0.15)).cornerRadius(16)
                    .focusable()
                }
            }
            .padding(40)
        }
        .navigationTitle("Úvod")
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
        List {
            if props.isEmpty && pp.isEmpty && notes.isEmpty { Text("Scenár nemá rekvizity, PP ani poznámky.").foregroundColor(.secondary) }
            if !props.isEmpty { Section("Rekvizity") { ForEach(props) { e in item(e) } } }
            if !pp.isEmpty { Section("Product placement (PP)") { ForEach(pp) { e in item(e) } } }
            if !notes.isEmpty { Section("Produkčné poznámky") { ForEach(notes) { e in item(e) } } }
        }
        .navigationTitle("Výpisy a poznámky")
    }
    func item(_ e: ListEntry) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(e.text).font(.body)
            Text(e.where_).font(.callout).foregroundColor(.secondary)
        }
        .padding(.vertical, 6)
        .focusable()
    }
}

struct DayView: View {
    let day: DayData
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                ForEach(day.lines) { l in
                    HStack(alignment: .top, spacing: 24) {
                        if let im = l.image { Image(uiImage: im).resizable().scaledToFill().frame(width: 260, height: 170).clipped().cornerRadius(12) }
                        VStack(alignment: .leading, spacing: 8) {
                            Text(l.head).font(.title3.bold()).foregroundColor(l.kind == "scene" ? .primary : .orange)
                            if !l.people.isEmpty { Text("Postavy: " + l.people).font(.callout).foregroundColor(.secondary) }
                            if !l.body.isEmpty { Text(l.body).font(.body) }
                        }
                        Spacer(minLength: 0)
                    }
                    .padding(20)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color.gray.opacity(0.15)).cornerRadius(16)
                    .focusable()
                }
            }
            .padding(40)
        }
        .navigationTitle(day.title)
    }
}

struct PeopleView: View {
    let people: [Person]
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                ForEach(people) { p in
                    HStack(alignment: .top, spacing: 28) {
                        Group {
                            if let im = p.photo { Image(uiImage: im).resizable().scaledToFill() }
                            else { Image(systemName: "person.fill").resizable().scaledToFit().padding(40).foregroundColor(.gray) }
                        }
                        .frame(width: 220, height: 260).background(Color.gray.opacity(0.2)).clipped().cornerRadius(14)
                        VStack(alignment: .leading, spacing: 8) {
                            Text(p.name + (p.age.isEmpty ? "" : ", " + p.age)).font(.title2.bold())
                            if !p.role.isEmpty { Text(p.role).foregroundColor(.secondary) }
                            if !p.phone.isEmpty || !p.email.isEmpty { Text([p.phone, p.email].filter { !$0.isEmpty }.joined(separator: "   ")).font(.callout) }
                            if !p.desc.isEmpty { Text(p.desc).font(.body) }
                        }
                        Spacer(minLength: 0)
                    }
                    .padding(20)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color.gray.opacity(0.15)).cornerRadius(16)
                    .focusable()
                }
            }
            .padding(40)
        }
        .navigationTitle("Postavy")
    }
}
