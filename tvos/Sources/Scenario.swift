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
            if let t = b["note"] as? String, !plain(t).isEmpty { parts.append("Poznámka: " + plain(t)) }
            if let t = b["notes"] as? String, !plain(t).isEmpty { parts.append(plain(t)) }
            let who = ((b["people"] as? [String]) ?? []).compactMap { names[$0] }.filter { !$0.isEmpty }.joined(separator: ", ")
            var img: UIImage?
            if let m = (b["media"] as? [[String: Any]])?.first { img = imageFrom(dataURL: m["thumb"] as? String) }
            if head.isEmpty && parts.isEmpty { continue }
            lines.append(Line(head: head, body: parts.joined(separator: "\n"), people: who, kind: type, image: img))
        }
        let label = d["label"] as? String ?? "DEŇ"
        let t = d["title"] as? String ?? ""
        let date = d["date"] as? String ?? ""
        sc.days.append(DayData(title: [label, t, date].filter { !$0.isEmpty }.joined(separator: " – "), lines: lines))
    }
    return sc
}

struct ScenarioView: View {
    let dav: Dav
    let folder: DavItem
    var body: some View {
        Loading(load: { () async throws -> ([DavItem], [DavItem], Scenario?) in
            let items = try await dav.list(folder.path)
            let exp = items.first { $0.isDir && $0.name == "EXPORT" }
            let pdfs = exp != nil ? try await dav.list(exp!.path).filter { $0.name.lowercased().hasSuffix(".pdf") } : []
            var sc: Scenario?
            if let f = items.first(where: { $0.name.lowercased().hasSuffix(".rundown") }) { sc = parseScenario(try await dav.get(f.path)) }
            return (items, pdfs, sc)
        }) { (_, pdfs, sc) in
            List {
                if !pdfs.isEmpty {
                    Section("Dokumenty (PDF)") {
                        ForEach(pdfs) { f in NavigationLink(f.name.replacingOccurrences(of: ".pdf", with: "")) { PDFReader(dav: dav, file: f) } }
                    }
                }
                if let s = sc {
                    Section("Scenár") {
                        ForEach(s.days) { d in NavigationLink(d.title) { DayView(day: d) } }
                    }
                    if !s.people.isEmpty {
                        Section("Postavy") { NavigationLink("Postavy (\(s.people.count))") { PeopleView(people: s.people) } }
                    }
                } else if pdfs.isEmpty {
                    Text("V priečinku nie je scenár ani PDF.")
                }
            }
        }
        .navigationTitle(folder.name)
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
