import SwiftUI
import UIKit

/// Diagnostika čítania z WhatsAppu: iba počty a stavy. Žiadne texty správ, mená, názvy konverzácií ani heslá.
enum Diag {
    private static let key = "diag.log"
    static func log(_ s: String) {
        let df = DateFormatter(); df.locale = Locale(identifier: "en_US_POSIX"); df.dateFormat = "d.M. HH:mm:ss"
        var a = UserDefaults.standard.stringArray(forKey: key) ?? []
        a.append(df.string(from: Date()) + "  " + s)
        UserDefaults.standard.set(Array(a.suffix(400)), forKey: key)
    }
    static var text: String {
        let v = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "?"
        return "Rundown \(v) · iOS \(UIDevice.current.systemVersion) · \(UIDevice.current.model)\n" + (UserDefaults.standard.stringArray(forKey: key) ?? []).joined(separator: "\n")
    }
    static func clear() { UserDefaults.standard.removeObject(forKey: key) }
}

struct DiagView: View {
    @State private var text = Diag.text
    @State private var copied = false
    var body: some View {
        ScrollView { Text(text).font(.system(size: 11, design: .monospaced)).textSelection(.enabled).frame(maxWidth: .infinity, alignment: .leading).padding() }
            .navigationTitle("Diagnostika")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItemGroup(placement: .navigationBarTrailing) {
                    Button(copied ? "Skopírované" : "Kopírovať") { UIPasteboard.general.string = text; copied = true }
                    Button { Diag.clear(); text = Diag.text; copied = false } label: { Image(systemName: "trash") }.accessibilityLabel("Vymazať záznam")
                }
            }
    }
}
