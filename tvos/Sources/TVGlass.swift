import SwiftUI

// Sklo na Apple TV – rovnaký vzhľad ako na iPhone: predvolené tmavé pozadie, na ňom sklenené plochy.
// tvOS 26 = skutočné systémové sklo (glassEffect), staršie tvOS = rozostrenie s leskom a svetlou hranou.
struct TVGlass: ViewModifier {
    var radius: CGFloat = 26
    var focused = false
    var tint = ""              // farba bloku (pás, poznámka, štáb …)
    var solid = false          // celý vo farbe
    func body(content: Content) -> some View {
        let shape = RoundedRectangle(cornerRadius: radius, style: .continuous)
        content
            .background {
                ZStack {
                    shape.fill(LinearGradient(colors: [Color.white.opacity(focused ? 0.38 : 0.20), Color.white.opacity(focused ? 0.22 : 0.07)], startPoint: .topLeading, endPoint: .bottomTrailing))
                    if !tint.isEmpty {
                        shape.fill(LinearGradient(colors: [Color(hex: tint).opacity(solid ? 0.95 : 0.55), Color(hex: tint).opacity(solid ? 0.80 : 0.12)], startPoint: .leading, endPoint: .trailing))
                    }
                }
                .shadow(color: .black.opacity(focused ? 0 : 0.14), radius: 14, y: 8)
            }
            .overlay(shape.strokeBorder(LinearGradient(colors: [Color.white.opacity(focused ? 1 : 0.55), Color.white.opacity(focused ? 0.55 : 0.08), Color.white.opacity(focused ? 0.8 : 0.22)], startPoint: .topLeading, endPoint: .bottomTrailing), lineWidth: focused ? 4 : 1.5).allowsHitTesting(false))
    }
}

extension View {
    func tvGlass(_ radius: CGFloat = 26, focused: Bool = false, tint: String = "", solid: Bool = false) -> some View {
        modifier(TVGlass(radius: radius, focused: focused, tint: tint, solid: solid))
    }
}

/// Sklenená karta na výber ovládačom (namiesto systémovej .card).
struct TVGlassCard: ButtonStyle {
    var radius: CGFloat = 26
    var tint = ""
    var solid = false
    func makeBody(configuration: Configuration) -> some View { Card(label: configuration.label, pressed: configuration.isPressed, radius: radius, tint: tint, solid: solid) }
    private struct Card<L: View>: View {
        let label: L
        let pressed: Bool
        let radius: CGFloat
        let tint: String
        let solid: Bool
        @Environment(\.isFocused) private var focused
        var body: some View {
            label.tvGlass(radius, focused: focused, tint: tint, solid: solid)
                .compositingGroup()
                .scaleEffect(pressed ? 0.99 : focused ? 1.035 : 1)
                .shadow(color: .black.opacity(focused ? 0.38 : 0), radius: 28, y: 18)
                .animation(.spring(response: 0.3, dampingFraction: 0.75), value: focused)
        }
    }
}

/// Pozadie celej appky: fotka z nakrúcania pod fialovým prechodom.
struct TVBackdrop: View {
    private func c(_ r: Double, _ g: Double, _ b: Double) -> Color { Color(red: r / 255, green: g / 255, blue: b / 255) }
    var body: some View {
        ZStack {
            // fotka z nakrúcania a cez ňu fialový prechod s 98 % nepriehľadnosťou
            Color.black.overlay { Image("Backdrop").resizable().scaledToFill() }.clipped()
            ZStack {
                    LinearGradient(stops: [.init(color: c(132, 112, 236), location: 0), .init(color: c(92, 71, 204), location: 0.45), .init(color: c(48, 34, 128), location: 1)],
                                   startPoint: .topLeading, endPoint: .bottomTrailing)
                    // farebné svetlá pod sklom – dávajú pozadiu hĺbku
                    RadialGradient(colors: [c(236, 120, 214).opacity(0.55), .clear], center: .init(x: 0.92, y: 0.08), startRadius: 0, endRadius: 900)
                    RadialGradient(colors: [c(70, 190, 255).opacity(0.40), .clear], center: .init(x: 0.05, y: 0.95), startRadius: 0, endRadius: 1000)
                    RadialGradient(colors: [c(190, 170, 255).opacity(0.45), .clear], center: .init(x: 0.3, y: 0.05), startRadius: 0, endRadius: 800)
            }
            .compositingGroup()
            .opacity(0.98)
        }
        .ignoresSafeArea()
    }
}

extension View {
    func tvBackdrop() -> some View { frame(maxWidth: .infinity, maxHeight: .infinity).background(TVBackdrop()) }
}
