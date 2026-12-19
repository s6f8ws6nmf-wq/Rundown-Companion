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
        DocumentGroup(newDocument: RundownDocument()) { file in
            EditorScreen(document: file.$document, fileName: file.fileURL?.deletingPathExtension().lastPathComponent ?? "")
        }
    }
}

struct EditorScreen: View {
    @Binding var document: RundownDocument
    let fileName: String

    var body: some View {
        WebEditor(document: $document, fileName: fileName)
            .ignoresSafeArea(.container, edges: .bottom)
            .navigationBarTitleDisplayMode(.inline)
            .onOpenURL { TVPair.handle($0) }
    }
}
