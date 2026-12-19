import SwiftUI
import UniformTypeIdentifiers

extension UTType {
    static let rundown = UTType(exportedAs: "sk.creativision.rundown", conformingTo: .json)
}

/// The scenario file (.rundown = JSON). The editor (web/) gets and returns the whole text.
struct RundownDocument: FileDocument {
    static var readableContentTypes: [UTType] { [.rundown, .json] }
    static var writableContentTypes: [UTType] { [.rundown] }

    var text: String

    init(text: String = "") { self.text = text }

    init(configuration: ReadConfiguration) throws {
        guard let data = configuration.file.regularFileContents, let s = String(data: data, encoding: .utf8) else {
            throw CocoaError(.fileReadCorruptFile)
        }
        text = s
    }

    func fileWrapper(configuration: WriteConfiguration) throws -> FileWrapper {
        FileWrapper(regularFileWithContents: Data(text.utf8))
    }
}

@main
struct RundownApp: App {
    @UIApplicationDelegateAdaptor(AppDel.self) var appDel
    var body: some Scene {
        WindowGroup {
            EditorScreen()
        }
    }
}

/// Appka sa otvorí rovno v prehliadači scenárov (bez dokumentového prehliadača iOS) – scenáre sa berú z priečinka projektov.
struct EditorScreen: View {
    var body: some View {
        WebEditor()
            .ignoresSafeArea(.container, edges: .bottom)
            .onOpenURL { u in if u.isFileURL { Workspace.openExternal(u) } else { TVPair.handle(u) } }
    }
}
