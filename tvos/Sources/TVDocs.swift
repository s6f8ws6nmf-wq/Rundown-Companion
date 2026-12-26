import SwiftUI
import UIKit

// Údaje z tv.js
struct TVPic: Codable, Hashable { let thumb: String; let url: String; let cap: String }
struct TVPart: Codable, Hashable { let label: String; let text: String }
struct TVCast: Codable, Hashable { let name, role, photo: String }
struct TVBlock: Codable, Hashable, Identifiable { let id, kind, name, title, time, map, cliff: String; let parts, side: [TVPart]; let cast: [TVCast]; let photos: [TVPic] }
struct TVDay: Codable, Hashable, Identifiable { let id, label, title, date: String; let blocks: [TVBlock] }
struct TVPerson: Codable, Hashable, Identifiable { let id, name, role, age, desc, photo: String; let host: Bool }
struct TVSlide: Codable, Hashable, Identifiable { let id, title, text: String; let photos: [TVPic]; let people: [TVPerson] }
struct TVRow: Codable, Hashable, Identifiable { let id, time, text, sub, who: String }
struct TVMember: Codable, Hashable, Identifiable { let id, role, name, call: String }
struct TVDispoDay: Codable, Hashable, Identifiable { let id, label, title, date: String; let rows: [TVRow]; let crew: [TVMember] }
struct TVDocData: Codable { let title, show, tagline: String; let days: [TVDay]; let people: [TVPerson]; let slides: [TVSlide]; let dispo: [TVDispoDay] }

enum TVImages {
    private static let cache = NSCache<NSString, UIImage>()
    static func data(_ s: String) -> UIImage? {
        guard s.hasPrefix("data:"), let c = s.firstIndex(of: ",") else { return nil }
        let key = "\(s.hashValue)" as NSString
        if let i = cache.object(forKey: key) { return i }
        guard let d = Data(base64Encoded: String(s[s.index(after: c)...]), options: .ignoreUnknownCharacters), let i = UIImage(data: d) else { return nil }
        cache.setObject(i, forKey: key)
        return i
    }
}

struct TVImage: View {
    let src: String
    var fill = true
    var body: some View {
        Color.gray.opacity(0.18).overlay {
            if let i = TVImages.data(src) { Image(uiImage: i).resizable().aspectRatio(contentMode: fill ? .fill : .fit) }
            else { Image(systemName: "photo").font(.largeTitle).foregroundStyle(.secondary) }
        }
        .clipped()
    }
}

/// Blok, ktorý sa dá označiť ovládačom – tak sa na TV posúva dlhý text.
struct TVFocusText<Content: View>: View {
    var flat = false            // vnútri skleneného panela: bez vlastného skla
    @ViewBuilder var content: () -> Content
    @FocusState private var on: Bool
    var body: some View {
        let box = content().frame(maxWidth: .infinity, alignment: .leading).padding(flat ? 20 : 24)
        Group {
            if flat { box.background(Color.white.opacity(on ? 0.14 : 0), in: RoundedRectangle(cornerRadius: 18, style: .continuous)) }
            else { box.tvGlass(22, focused: on) }
        }
        .focusable().focused($on)
    }
}

/// Dlhý text po častiach, aby sa dal posúvať.
func tvChunks(_ s: String, _ max: Int = 420) -> [String] {
    var out: [String] = [], cur = ""
    for line in s.components(separatedBy: "\n") {
        if !cur.isEmpty && cur.count + line.count > max { out.append(cur); cur = "" }
        cur += (cur.isEmpty ? "" : "\n") + line
    }
    if !cur.isEmpty { out.append(cur) }
    return out
}

struct TVDocScreen: View {
    let dav: Dav
    let doc: DocInfo
    @State private var data: TVDocData?
    @State private var err = ""

    var body: some View {
        Group {
            if let d = data {
                switch doc.kind {
                case "pres": TVSlides(doc: d)
                case "dispo": TVDispo(doc: d)
                default: TVScenario(doc: d)
                }
            } else if !err.isEmpty { Text(err).foregroundStyle(.red) }
            else { ProgressView("Načítavam…") }
        }
        .tvBackdrop()
        .task { if data == nil { await load() } }
    }

    private func load() async {
        do {
            guard let f = doc.file else { throw DavError.parse }
            let text = String(decoding: try await dav.get(f), as: UTF8.self)
            guard let json = RDJS.shared.call("tvDoc", [text]) else { err = "Dokument sa nepodarilo spracovať. \(RDJS.shared.lastError)"; return }
            data = try JSONDecoder().decode(TVDocData.self, from: Data(json.utf8))
        } catch { err = error.localizedDescription }
    }
}

struct TVScenario: View {
    let doc: TVDocData
    @State private var day = 0
    @State private var cast = false
    @State private var open: TVBlock?

    var body: some View {
        HStack(alignment: .top, spacing: 40) {
            ScrollView {
                VStack(spacing: 14) {
                    ForEach(Array(doc.days.enumerated()), id: \.element.id) { i, d in
                        Button { day = i; cast = false } label: {
                            VStack(alignment: .leading) {
                                Text(d.label).font(.headline)
                                if !d.title.isEmpty { Text(d.title).font(.caption).lineLimit(1).minimumScaleFactor(0.7) }
                                if !d.date.isEmpty { Text(d.date).font(.caption).lineLimit(1).minimumScaleFactor(0.7) }
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .opacity(!cast && day == i ? 1 : 0.6)
                            .padding(.horizontal, 26).padding(.vertical, 18)
                        }
                        .buttonStyle(TVGlassCard(radius: 22))
                    }
                    if !doc.people.isEmpty {
                        Button { cast = true } label: { Label("Postavy", systemImage: "person.2").frame(maxWidth: .infinity, alignment: .leading).opacity(cast ? 1 : 0.6).padding(.horizontal, 26).padding(.vertical, 18) }
                            .buttonStyle(TVGlassCard(radius: 22))
                    }
                }.padding(16)
            }
            .frame(width: 420)
            .focusSection()
            ScrollView {
                if cast { TVPeople(people: doc.people).padding(16) }
                else if day < doc.days.count {
                    LazyVStack(spacing: 20) {
                        ForEach(doc.days[day].blocks) { b in
                            Button { open = b } label: { TVBlockRow(b: b) }.buttonStyle(TVGlassCard())
                        }
                        if doc.days[day].blocks.isEmpty { Text("Tento deň zatiaľ nemá žiadne scény.").foregroundStyle(.secondary) }
                    }.padding(30)
                }
            }
            .focusSection()
        }
        .navigationTitle(doc.title)
        .fullScreenCover(item: $open) { TVBlockDetail(b: $0) }
        #if targetEnvironment(simulator)
        .task { if UserDefaults.standard.string(forKey: "shot") == "block" { open = doc.days.first?.blocks.first } }
        #endif
    }
}

struct TVBlockRow: View {
    let b: TVBlock
    var body: some View {
        HStack(alignment: .top, spacing: 24) {
            Text(b.time).font(.title3.monospacedDigit().bold()).lineLimit(1).minimumScaleFactor(0.6).frame(width: 170, alignment: .leading)
            VStack(alignment: .leading, spacing: 6) {
                Text(b.title).font(.headline)
                if b.kind != "scene" && !b.name.isEmpty { Text(b.name).font(.caption).foregroundStyle(.secondary) }
                if let p = b.parts.first { Text(p.text).font(.caption).lineLimit(4) }
                if !b.cliff.isEmpty { Label(b.cliff, systemImage: "exclamationmark.triangle.fill").font(.caption).foregroundStyle(.orange).lineLimit(1) }
            }
            Spacer(minLength: 0)
            if let m = b.photos.first { TVImage(src: m.thumb).frame(width: 150, height: 100).clipShape(RoundedRectangle(cornerRadius: 10)) }
            if !b.side.isEmpty || !b.cast.isEmpty {
                Divider()
                VStack(alignment: .leading, spacing: 10) {
                    if !b.cast.isEmpty { TVCastList(cast: b.cast, size: 46) }
                    ForEach(Array(b.side.enumerated()), id: \.offset) { _, p in TVSideItem(p: p, lines: 3) }
                }
                .frame(width: 370, alignment: .leading)
            }
        }
        .padding(26)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// Účinkujúci v pravom paneli – okrúhla fotka (bez fotky iniciály) a meno.
struct TVCastList: View {
    let cast: [TVCast]
    var size: CGFloat = 70
    var body: some View {
        VStack(alignment: .leading, spacing: size / 5) {
            Text("ÚČINKUJÚCI").font(.caption2.bold()).foregroundStyle(.secondary)
            ForEach(Array(cast.enumerated()), id: \.offset) { _, q in
                HStack(spacing: 16) {
                    Group {
                        if q.photo.isEmpty {
                            Color.gray.opacity(0.35).overlay { Text(q.name.split(separator: " ").prefix(2).compactMap { $0.first }.map(String.init).joined()).font(.system(size: size * 0.36, weight: .bold)) }
                        } else { TVImage(src: q.photo) }
                    }
                    .frame(width: size, height: size).clipShape(Circle())
                    VStack(alignment: .leading, spacing: 0) {
                        Text(q.name).font(.caption).lineLimit(1)
                        if !q.role.isEmpty { Text(q.role).font(.caption2).foregroundStyle(.secondary).lineLimit(1) }
                    }
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// Jedna položka pravého panela pre produkciu.
struct TVSideItem: View {
    let p: TVPart
    var lines: Int? = nil
    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(p.label).font(.caption2.bold()).foregroundStyle(.secondary)
            Text(p.text).font(.caption).lineLimit(lines).fixedSize(horizontal: false, vertical: true)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

struct TVBlockDetail: View {
    let b: TVBlock
    var body: some View {
        ScrollView {
            HStack(alignment: .top, spacing: 40) {
                text
                if !b.side.isEmpty || !b.cast.isEmpty || !b.map.isEmpty { panel.frame(width: 560).focusSection() }
            }
            .padding(70)
        }
        .tvBackdrop()
    }

    private var text: some View {
        VStack(alignment: .leading, spacing: 14) {
            TVFocusText {
                VStack(alignment: .leading, spacing: 8) {
                    Text([b.time, b.title].filter { !$0.isEmpty }.joined(separator: "  ")).font(.title2.bold())
                    if !b.cliff.isEmpty { Text("CLIFFHANGER: " + b.cliff).foregroundStyle(.orange) }
                }
            }
            ForEach(Array(b.parts.enumerated()), id: \.offset) { _, p in
                ForEach(Array(tvChunks(p.text).enumerated()), id: \.offset) { i, t in
                    TVFocusText {
                        VStack(alignment: .leading, spacing: 6) {
                            if i == 0 && !p.label.isEmpty { Text(p.label).font(.caption.bold()).foregroundStyle(.secondary) }
                            Text(t)
                        }
                    }
                }
            }
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 480), spacing: 30)], spacing: 30) {
                ForEach(Array(b.photos.enumerated()), id: \.offset) { _, m in
                    TVFocusText { TVImage(src: m.thumb, fill: false).frame(height: 320) }
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .topLeading)
        .focusSection()
    }

    private var panel: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("PRE PRODUKCIU").font(.headline).padding(.horizontal, 20).padding(.bottom, 6)
            if !b.cast.isEmpty { TVFocusText(flat: true) { TVCastList(cast: b.cast) } }
            ForEach(Array(b.side.enumerated()), id: \.offset) { _, p in
                ForEach(Array(tvChunks(p.text).enumerated()), id: \.offset) { _, t in
                    TVFocusText(flat: true) { TVSideItem(p: TVPart(label: p.label, text: t)) }
                }
            }
            if !b.map.isEmpty { TVFocusText(flat: true) { TVImage(src: b.map, fill: false).frame(height: 320) } }
        }
        .padding(.vertical, 20)
        .tvGlass(30)
    }
}

struct TVPeople: View {
    let people: [TVPerson]
    var body: some View {
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 330), spacing: 30, alignment: .top)], spacing: 30) {
            ForEach(people) { q in
                TVFocusText {
                    VStack(alignment: .leading, spacing: 8) {
                        TVImage(src: q.photo).frame(height: 260).clipShape(RoundedRectangle(cornerRadius: 12))
                        Text(q.name + (q.age.isEmpty ? "" : ", " + q.age)).font(.headline)
                        if !q.role.isEmpty { Text(q.role).font(.caption) }
                        if !q.desc.isEmpty { Text(q.desc).font(.caption2).foregroundStyle(.secondary).lineLimit(5) }
                    }
                }
            }
        }
    }
}

/// Prezentácia na celú obrazovku – listuje sa doľava a doprava na ovládači.
struct TVSlides: View {
    let doc: TVDocData
    @State private var i = 0
    @FocusState private var on: Bool

    var body: some View {
        ZStack {
            TVBackdrop()
            if doc.slides.isEmpty { Text("Prezentácia je prázdna.") }
            else { slide(doc.slides[min(i, doc.slides.count - 1)]) }
        }
        .foregroundStyle(.white)
        .toolbar(.hidden, for: .tabBar)
        .focusable().focused($on)
        .onAppear { on = true }
        .onMoveCommand { d in
            if d == .right { i = min(i + 1, max(doc.slides.count - 1, 0)) }
            if d == .left { i = max(i - 1, 0) }
        }
    }

    private func slide(_ s: TVSlide) -> some View {
        VStack(alignment: .leading, spacing: 30) {
            Text(s.title.isEmpty ? doc.title : s.title).font(.system(size: 64, weight: .heavy))
            if !s.people.isEmpty {
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 30), count: 4), spacing: 24) {
                    ForEach(s.people.prefix(8)) { q in
                        VStack(spacing: 6) {
                            TVImage(src: q.photo).frame(height: 250).clipShape(RoundedRectangle(cornerRadius: 14))
                            Text(q.name).font(.headline)
                            Text(q.role).font(.caption).lineLimit(1)
                        }
                    }
                }
            }
            HStack(alignment: .top, spacing: 40) {
                if !s.text.isEmpty { Text(s.text).font(.system(size: 34)).minimumScaleFactor(0.45).frame(maxWidth: .infinity, alignment: .topLeading) }
                if !s.photos.isEmpty {
                    let shown = Array(s.photos.prefix(4))
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 20), count: shown.count > 1 ? 2 : 1), spacing: 20) {
                        ForEach(Array(shown.enumerated()), id: \.offset) { _, m in
                            TVImage(src: m.thumb).frame(height: shown.count > 2 ? 320 : 560).clipShape(RoundedRectangle(cornerRadius: 14))
                        }
                    }
                    .frame(maxWidth: .infinity)
                }
            }
            Spacer(minLength: 0)
            Text("\(min(i, doc.slides.count - 1) + 1) / \(doc.slides.count)").font(.caption).opacity(0.6).frame(maxWidth: .infinity, alignment: .trailing)
        }
        .padding(60)
    }
}

struct TVDispo: View {
    let doc: TVDocData
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 40) {
                if doc.dispo.isEmpty { Text("Dispozície sú prázdne.").foregroundStyle(.secondary) }
                ForEach(doc.dispo) { d in
                    HStack(alignment: .top, spacing: 40) {
                        program(d)
                        if !d.crew.isEmpty { crew(d).frame(width: 520).focusSection() }
                    }
                }
            }
            .padding(60)
        }
        .navigationTitle(doc.title)
    }

    private func program(_ d: TVDispoDay) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text([d.label, d.title, d.date].filter { !$0.isEmpty }.joined(separator: " · ")).font(.title3.bold())
            ForEach(d.rows) { r in
                TVFocusText {
                    HStack(alignment: .top, spacing: 30) {
                        Text(r.time).font(.headline.monospacedDigit()).frame(width: 110, alignment: .leading)
                        VStack(alignment: .leading, spacing: 4) {
                            Text(r.text)
                            if !r.sub.isEmpty { Text(r.sub).font(.caption).foregroundStyle(.secondary) }
                        }
                        Spacer(minLength: 0)
                        if !r.who.isEmpty { Text(r.who).font(.caption).frame(width: 300, alignment: .trailing) }
                    }
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .topLeading)
        .focusSection()
    }

    private func crew(_ d: TVDispoDay) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text("ŠTÁB").font(.headline).padding(.horizontal, 20).padding(.bottom, 8)
            ForEach(d.crew) { c in
                TVFocusText(flat: true) {
                    HStack(spacing: 14) {
                        VStack(alignment: .leading, spacing: 0) {
                            Text(c.name).font(.caption.bold())
                            if !c.role.isEmpty { Text(c.role).font(.caption2).foregroundStyle(.secondary) }
                        }
                        Spacer(minLength: 0)
                        if !c.call.isEmpty { Text(c.call).font(.caption.monospacedDigit()) }
                    }
                }
            }
        }
        .padding(.vertical, 20)
        .tvGlass(30)
    }
}
