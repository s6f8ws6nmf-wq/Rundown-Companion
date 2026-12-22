import SwiftUI
import AVFoundation

/// Údaje z QR kódu: rundownapp://pair?s=<server>&u=<meno>&k=<kľúč>&l=<knižnica>
struct PairInfo {
    let server: String, user: String, key: String, lib: String

    init?(_ text: String) {
        guard let c = URLComponents(string: text.trimmingCharacters(in: .whitespacesAndNewlines)), c.scheme == "rundownapp", c.host == "pair" else { return nil }
        let q = Dictionary(uniqueKeysWithValues: (c.queryItems ?? []).compactMap { i in i.value.map { (i.name, $0) } })
        guard let s = q["s"], let u = q["u"], let k = q["k"], !s.isEmpty, !u.isEmpty, !k.isEmpty else { return nil }
        server = s; user = u; key = k; lib = q["l"] ?? ""
    }
}

struct PairView: View {
    @EnvironmentObject var store: Store
    @State private var scanning = false
    @State private var busy = false
    @State private var err = ""
    @State private var manual = false
    @State private var server = ""
    @State private var user = ""
    @State private var pass = ""

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 22) {
                    Image(systemName: "qrcode.viewfinder").font(.system(size: 72)).foregroundColor(.accentColor).padding(.top, 30)
                    Text("Rundown").font(.largeTitle.bold())
                    Text("Na Macu otvorte Nastavenia › Súbory a cloud › „Spárovať iPhone“ a ukážte QR kód.").multilineTextAlignment(.center).foregroundColor(.secondary)
                    Button { err = ""; scanning = true } label: { Label("Naskenovať QR kód", systemImage: "camera").frame(maxWidth: .infinity) }
                        .buttonStyle(.borderedProminent).controlSize(.large).disabled(busy)
                    if busy { ProgressView("Overujem prihlásenie…") }
                    if !err.isEmpty { Text(err).foregroundColor(.red).multilineTextAlignment(.center) }
                    DisclosureGroup("Prihlásiť ručne", isExpanded: $manual) {
                        VStack(spacing: 10) {
                            TextField("Server, napr. cloud.priklad.sk", text: $server).textInputAutocapitalization(.never).autocorrectionDisabled().keyboardType(.URL).textFieldStyle(.roundedBorder)
                            TextField("Používateľ", text: $user).textInputAutocapitalization(.never).autocorrectionDisabled().textFieldStyle(.roundedBorder)
                            SecureField("Heslo aplikácie", text: $pass).textFieldStyle(.roundedBorder)
                            Button("Prihlásiť") { Task { await login(server: server, user: user, key: pass, lib: "") } }
                                .buttonStyle(.bordered).disabled(busy || server.isEmpty || user.isEmpty || pass.isEmpty)
                        }.padding(.top, 8)
                    }
                }
                .padding(24).glass(24).padding(16)
            }
            .background(GlassBackdrop())
            .navigationTitle("Spárovanie")
            .navigationBarTitleDisplayMode(.inline)
        }
        .sheet(isPresented: $scanning) {
            NavigationStack {
                QRScanner { text in
                    scanning = false
                    if let p = PairInfo(text) { Task { await login(server: p.server, user: p.user, key: p.key, lib: p.lib) } }
                    else { err = "Tento QR kód nepatrí Rundown Companion. Zobrazte kód v Nastavenia › Súbory a cloud › Spárovať iPhone." }
                }
                .ignoresSafeArea()
                .navigationTitle("Naskenujte QR kód")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar { ToolbarItem(placement: .navigationBarTrailing) { Button("Zavrieť") { scanning = false } } }
            }
        }
    }

    func login(server: String, user: String, key: String, lib: String) async {
        busy = true; err = ""
        let dav = Dav(server: server, user: user, password: key)
        do {
            _ = try await dav.list(dav.root)
            if !lib.isEmpty { UserDefaults.standard.set(lib, forKey: "lib") }
            store.login(server: server, user: user, key: key)
        } catch { err = error.localizedDescription }
        busy = false
    }
}

struct QRScanner: UIViewControllerRepresentable {
    let onCode: (String) -> Void
    func makeUIViewController(context: Context) -> ScannerVC { let v = ScannerVC(); v.onCode = onCode; return v }
    func updateUIViewController(_ vc: ScannerVC, context: Context) {}
}

final class ScannerVC: UIViewController, AVCaptureMetadataOutputObjectsDelegate {
    var onCode: ((String) -> Void)?
    private let session = AVCaptureSession()
    private var preview: AVCaptureVideoPreviewLayer?
    private var done = false

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black
        guard let dev = AVCaptureDevice.default(for: .video), let input = try? AVCaptureDeviceInput(device: dev), session.canAddInput(input) else { return }
        session.addInput(input)
        let out = AVCaptureMetadataOutput()
        guard session.canAddOutput(out) else { return }
        session.addOutput(out)
        out.setMetadataObjectsDelegate(self, queue: .main)
        out.metadataObjectTypes = [.qr]
        let layer = AVCaptureVideoPreviewLayer(session: session)
        layer.videoGravity = .resizeAspectFill
        layer.frame = view.bounds
        view.layer.addSublayer(layer)
        preview = layer
    }

    override func viewDidLayoutSubviews() { super.viewDidLayoutSubviews(); preview?.frame = view.bounds }

    override func viewWillAppear(_ animated: Bool) {
        super.viewWillAppear(animated)
        let s = session
        DispatchQueue.global(qos: .userInitiated).async { if !s.isRunning { s.startRunning() } }
    }

    override func viewWillDisappear(_ animated: Bool) {
        super.viewWillDisappear(animated)
        let s = session
        DispatchQueue.global(qos: .userInitiated).async { if s.isRunning { s.stopRunning() } }
    }

    func metadataOutput(_ output: AVCaptureMetadataOutput, didOutput metadataObjects: [AVMetadataObject], from connection: AVCaptureConnection) {
        guard !done, let m = metadataObjects.first as? AVMetadataMachineReadableCodeObject, let s = m.stringValue else { return }
        done = true
        onCode?(s)
    }
}
