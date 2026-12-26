import SwiftUI

// Sklo na Apple TV – rovnaký vzhľad ako na iPhone: predvolené tmavé pozadie, na ňom sklenené plochy.
// tvOS 26 = skutočné systémové sklo (glassEffect), staršie tvOS = rozostrenie s leskom a svetlou hranou.
private let shine = LinearGradient(colors: [Color.white.opacity(0.16), Color.white.opacity(0.03)], startPoint: .topLeading, endPoint: .bottomTrailing)
private let edge = LinearGradient(colors: [Color.white.opacity(0.30), Color.white.opacity(0.07)], startPoint: .top, endPoint: .bottom)

struct TVGlass: ViewModifier {
    var radius: CGFloat = 26
    var focused = false
    func body(content: Content) -> some View {
        let shape = RoundedRectangle(cornerRadius: radius, style: .continuous)
        let lit = content.background(shape.fill(Color.white.opacity(focused ? 0.16 : 0)))
        #if compiler(>=6.2)
        if #available(tvOS 26.0, *) {
            lit.glassEffect(.regular, in: shape).overlay(shape.stroke(edge, lineWidth: focused ? 3 : 1.5).allowsHitTesting(false))
        } else { classic(lit, shape) }
        #else
        classic(lit, shape)
        #endif
    }
    private func classic(_ content: some View, _ shape: RoundedRectangle) -> some View {
        content
            .background(ZStack { shape.fill(.ultraThinMaterial); shape.fill(shine) })
            .overlay(shape.stroke(edge, lineWidth: focused ? 3 : 1.5).allowsHitTesting(false))
    }
}

extension View {
    func tvGlass(_ radius: CGFloat = 26, focused: Bool = false) -> some View { modifier(TVGlass(radius: radius, focused: focused)) }
}

/// Sklenená karta na výber ovládačom (namiesto systémovej .card).
struct TVGlassCard: ButtonStyle {
    var radius: CGFloat = 26
    func makeBody(configuration: Configuration) -> some View { Card(label: configuration.label, pressed: configuration.isPressed, radius: radius) }
    private struct Card<L: View>: View {
        let label: L
        let pressed: Bool
        let radius: CGFloat
        @Environment(\.isFocused) private var focused
        var body: some View {
            label.tvGlass(radius, focused: focused)
                .scaleEffect(pressed ? 0.99 : focused ? 1.025 : 1)
                .shadow(color: .black.opacity(focused ? 0.45 : 0), radius: 22, y: 12)
                .animation(.easeOut(duration: 0.15), value: focused)
        }
    }
}

/// Pozadie celej appky: fialový prechod z ikony aplikácie.
struct TVBackdrop: View {
    private func c(_ r: Double, _ g: Double, _ b: Double) -> Color { Color(red: r / 255, green: g / 255, blue: b / 255) }
    var body: some View {
        LinearGradient(stops: [.init(color: c(167, 158, 251), location: 0), .init(color: c(151, 139, 243), location: 0.3), .init(color: c(92, 71, 217), location: 1)],
                       startPoint: .topLeading, endPoint: .bottomTrailing)
            .ignoresSafeArea()
    }
}

extension View {
    func tvBackdrop() -> some View { frame(maxWidth: .infinity, maxHeight: .infinity).background(TVBackdrop()) }
}
