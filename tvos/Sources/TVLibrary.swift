import SwiftUI

/// Čas slovom: dnes 20:41, včera 8:05, 24. 12. 2026 19:30
enum TVWhen {
    private static let time: DateFormatter = { let f = DateFormatter(); f.locale = Locale(identifier: "sk_SK"); f.dateFormat = "H:mm"; return f }()
    private static let full: DateFormatter = { let f = DateFormatter(); f.locale = Locale(identifier: "sk_SK"); f.dateFormat = "d. M. yyyy H:mm"; return f }()
    static func text(_ d: Date) -> String {
        let c = Calendar.current
        return c.isDateInToday(d) ? "dnes " + time.string(from: d) : c.isDateInYesterday(d) ? "včera " + time.string(from: d) : full.string(from: d)
    }
}

/// Domov: výber knižnice. Po výbere sa otvorí záložka Knižnica.
struct TVHome: View {
    @EnvironmentObject var lib: LibStore
    var opened: () -> Void
    @AppStorage("tvLogoStamp") private var logoStamp = 0          // „Aktualizovať knižnice“ načíta znova aj obrázky

    var body: some View {
        ScrollView {
            VStack(spacing: 30) {
                Text("Knižnice").font(.title.bold()).frame(maxWidth: .infinity)
                    .overlay(alignment: .trailing) {          // v rohu: kedy sa naposledy načítalo z cloudu
                        VStack(alignment: .trailing, spacing: 4) {
                            Text(lib.loading ? "Aktualizujem…" : lib.offline ? "Bez spojenia" : "Posledná aktualizácia")
                            if let u = lib.updated { Text(TVWhen.text(u)).fontWeight(.bold) }
                        }
                        .font(.caption2).foregroundStyle(.white.opacity(0.75))
                    }
                if !lib.err.isEmpty { Text(lib.err).foregroundStyle(.red) }
                if lib.libs.isEmpty { Text(lib.loading ? "Načítavam…" : "V cloude nie je žiadna knižnica.").foregroundStyle(.secondary) }
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 40), count: 4), spacing: 40) {
                    ForEach(lib.libs, id: \.path) { l in
                        Button {
                            if lib.lib?.path != l.path { Task { await lib.select(l) } }
                            opened()
                        } label: { TVLibCard(dav: lib.dav, l: l, stamp: logoStamp) }
                        .buttonStyle(TVGlassCard(radius: 38))
                    }
                }
            }
            .padding(50)
        }
    }
}

struct TVLibrary: View {
    @EnvironmentObject var lib: LibStore
    @State private var path = NavigationPath()

    /// Riadky ako na Macu: prezentácia, scenár a dispozícia spolu. Koncepty sa na TV neukazujú.
    private var rows: [DocRow] {
        DocRow.build(lib.docs.filter { $0.file != nil }).compactMap { r in
            var r = r
            if let s = r.scen, s.kind == "scen", s.concept == true || s.state == "KONCEPT" { r.scen = nil }
            return r.all.isEmpty && r.scen == nil ? nil : r
        }
    }

    /// Dokumenty vybranej knižnice. Knižnica sa vyberá v záložke Domov.
    var body: some View {
        NavigationStack(path: $path) {
            Group {
                if let l = lib.lib { documents(l) }
                else { Text(lib.loading ? "Načítavam…" : "Vyberte knižnicu v záložke Domov.").foregroundStyle(.secondary) }
            }
            .tvBackdrop()
            .navigationDestination(for: DocInfo.self) { TVDocScreen(dav: lib.dav, doc: $0) }
        }
        .onChange(of: lib.lib?.path) { _, _ in path = NavigationPath() }
        #if targetEnvironment(simulator)
        .task {
            let shot = UserDefaults.standard.string(forKey: "shot") ?? ""
            let want = ["docs": "", "scen": "scen", "block": "scen", "pres": "pres", "dispo": "dispo", "colors": "scen"][shot]
            guard let k = want else { return }
            for _ in 0..<60 {
                if let l = lib.libs.first(where: { $0.name.contains("UKÁŽKA") }) {
                    if lib.lib?.path != l.path { await lib.select(l) }
                    if k.isEmpty { return }
                    if let d = lib.docs(k).first(where: { $0.title.hasPrefix("Penzión Vzor") }) {
                        try? await Task.sleep(nanoseconds: 1_000_000_000)
                        path.append(d); return
                    }
                }
                try? await Task.sleep(nanoseconds: 1_000_000_000)
            }
        }
        #endif
    }

    private func documents(_ l: DavItem) -> some View {
        let ready = lib.lib?.path == l.path
        return ScrollView {
            VStack(spacing: 40) {
                Text(l.name).font(.title.bold())
                if !ready || rows.isEmpty { Text(!ready || lib.loading ? "Načítavam…" : "Nič tu nie je.").foregroundStyle(.secondary) }
                LazyVStack(spacing: 36) {
                    ForEach(ready ? rows : []) { group($0) }
                }
            }
            .padding(50)
        }
    }

    /// Jeden riadok: prezentácia vľavo, scenár v strede, dispozícia vpravo; prepojené do seba zapadajú ako puzzle.
    private func group(_ r: DocRow) -> some View {
        let cols = [r.pres, r.scen.map { [$0] } ?? [], r.dispo]
        return HStack(alignment: .top, spacing: 0) {
            ForEach(0..<3, id: \.self) { i in
                // so susedom sa spája; kde susedný dokument chýba, karta je zaoblená a ostane medzera
                let left = i > 0 && !cols[i - 1].isEmpty, right = i < 2 && !cols[i + 1].isEmpty
                VStack(spacing: 12) {
                    ForEach(cols[i]) { d in
                        let first = d.id == cols[i].first?.id
                        let shape = PuzzleShape(start: left && first ? .joint : .round, end: right && first ? .joint : .round, r: 30, c: 26)
                        NavigationLink(value: d) { TVDocCard(doc: d, log: d.id == r.scen?.id && !r.logs.isEmpty, shape: shape) }
                            .buttonStyle(TVPuzzleStyle(shape: shape))
                    }
                }
                .frame(maxWidth: .infinity)
                .zIndex(Double(3 - i))
            }
        }
        .focusSection()
    }
}

/// Karta dokumentu: ikona druhu, názov, séria, počet dní a scén, stav.
struct TVDocCard: View {
    let doc: DocInfo
    let log: Bool
    let shape: PuzzleShape
    @Environment(\.isFocused) private var focused

    private static let day: DateFormatter = { let f = DateFormatter(); f.locale = Locale(identifier: "sk_SK"); f.dateFormat = "d. M. yyyy H:mm"; return f }()
    private var meta: String {
        var a = ["\(doc.days) dní", "\(doc.scenes) scén"]
        if let m = doc.modified { a.append(TVDocCard.day.string(from: m)) }
        return a.joined(separator: " · ")
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(spacing: 16) {
                Image(Kind.icon(doc.kind)).renderingMode(.template).resizable().scaledToFit().frame(width: 30, height: 30).foregroundStyle(.white)
                    .frame(width: 50, height: 50)
                    .background(RoundedRectangle(cornerRadius: 12, style: .continuous).fill(tint))
                Text(doc.title).font(.system(size: 30, weight: .bold)).lineLimit(1)
                if !doc.ep.isEmpty { Text(doc.ep).font(.system(size: 22, weight: .bold)).opacity(0.75) }
                Spacer(minLength: 0)
                if doc.work { Image(systemName: "pin.fill").font(.system(size: 22)).foregroundStyle(tint) }
            }
            HStack(spacing: 12) {
                Text(meta).font(.system(size: 22)).opacity(0.8).lineLimit(1).minimumScaleFactor(0.7)
                Spacer(minLength: 0)
                if doc.state == "FINAL" { chip("FINAL", Color(red: 0.12, green: 0.54, blue: 0.30)) }
                if doc.state == "WORK" { chip("WORK", Color(red: 0.23, green: 0.42, blue: 0.84)) }
                if log { chip("LOG", Kind.color("log")) }
            }
            .frame(height: 38)
        }
        .foregroundStyle(focused ? Color.black : Color.white)
        .padding(.horizontal, 26).padding(.vertical, 26)
        .padding(.leading, shape.start == .joint ? 26 : 0)
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    /// Farba druhu; scenár má tmavšiu fialovú, aby ho bolo na fialovom pozadí vidno.
    private var tint: Color { doc.kind == "scen" ? Color(red: 0.27, green: 0.20, blue: 0.68) : Kind.color(doc.kind) }

    private func chip(_ t: String, _ c: Color) -> some View {
        Text(t).font(.system(size: 19, weight: .heavy)).kerning(1).foregroundStyle(.white)
            .padding(.horizontal, 16).frame(height: 38)
            .background(RoundedRectangle(cornerRadius: 10, style: .continuous).fill(c))
    }
}

/// Vybraná karta sa rozsvieti nabielo a mierne zväčší.
struct TVPuzzleStyle: ButtonStyle {
    let shape: PuzzleShape
    func makeBody(configuration: Configuration) -> some View { Look(configuration: configuration, shape: shape) }
    private struct Look: View {
        let configuration: Configuration
        let shape: PuzzleShape
        @Environment(\.isFocused) private var focused
        var body: some View {
            configuration.label
                .background(shape.fill(Color.white.opacity(focused ? 1 : 0.2)))          // rovnaké sklo ako riadky v nastaveniach
                .overlay(shape.stroke(Color.white.opacity(focused ? 0 : 0.35), lineWidth: 2))
                .scaleEffect(focused ? 1.05 : 1)
                .shadow(color: .black.opacity(focused ? 0.4 : 0), radius: 24, y: 14)
                .animation(.easeOut(duration: 0.15), value: focused)
        }
    }
}

/// Obrázok knižnice: súbor v jej priečinku (library.json / logo.png / logo.jpg), inak zo spoločných nastavení (kniznice.json).
enum TVLogos {
    static func load(_ dav: Dav, _ l: DavItem) async -> UIImage? {
        var files = ["logo.png", "logo.jpg"]
        if let d = try? await dav.get(l.path + "/library.json"), let o = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any], let f = o["logo"] as? String, !f.isEmpty { files.insert(f, at: 0) }
        for f in files { if let d = try? await dav.get(l.path + "/" + f), let im = UIImage(data: d) { return im } }
        let key = l.name.precomposedStringWithCanonicalMapping.uppercased().trimmingCharacters(in: .whitespacesAndNewlines)
        for dir in ["00 SYSTEM", "04 System"] {
            guard let d = try? await dav.get(dav.root + "/" + dir + "/kniznice.json"), let o = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any],
                  let libs = o["libs"] as? [String: Any], let x = libs[key] as? [String: Any], let s = x["logo"] as? String, let im = TVImages.data(s) else { continue }
            return im
        }
        return nil
    }
}

/// Karta knižnice – všetky rovnako veľké.
struct TVLibCard: View {
    let dav: Dav
    let l: DavItem
    var stamp = 0
    @State private var logo: UIImage?

    var body: some View {
        VStack(spacing: 22) {
            Group {
                if let i = logo {
                    Image(uiImage: i).resizable().scaledToFit().padding(14)
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                        .background(Color.white)
                } else {
                    Text(l.name.split(separator: " ").prefix(2).compactMap { $0.first }.map(String.init).joined())
                        .font(.system(size: 72, weight: .heavy, design: .rounded))
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                        .background(LinearGradient(colors: [Color.white.opacity(0.28), Color.white.opacity(0.06)], startPoint: .top, endPoint: .bottom))
                }
            }
            .frame(height: 180)
            .clipShape(RoundedRectangle(cornerRadius: 24, style: .continuous))
            Text(l.name).font(.system(size: 30, weight: .bold)).lineLimit(2).minimumScaleFactor(0.7).multilineTextAlignment(.center)
                .frame(maxWidth: .infinity).frame(height: 84)
        }
        .padding(20)
        .frame(maxWidth: .infinity)
        .task(id: l.etag + "\(stamp)") { if let i = await TVLogos.load(dav, l) { logo = i } }
    }
}
