import SwiftUI
import Network
import CryptoKit
import CoreImage.CIFilterBuiltins

/// Čaká v domácej sieti na prihlásenie z iPhonu (po naskenovaní QR kódu). Prijme iba správu zašifrovanú kľúčom z tohto QR kódu.
final class PairServer: ObservableObject {
    @Published var qr: UIImage?
    @Published var note = ""
    var onPair: ((String, String, String) -> Void)?
    private var listener: NWListener?
    private var conns: [NWConnection] = []
    private var key = SymmetricKey(size: .bits256)

    func start() {
        guard listener == nil else { return }
        key = SymmetricKey(size: .bits256)
        guard let l = try? NWListener(using: .tcp, on: .any) else { note = "QR kód sa nepodarilo pripraviť."; return }
        listener = l
        l.stateUpdateHandler = { [weak self] st in
            if case .ready = st, let port = l.port?.rawValue { self?.show(port: port) }
        }
        l.newConnectionHandler = { [weak self] c in self?.accept(c) }
        l.start(queue: .main)
    }

    func stop() { listener?.cancel(); listener = nil; conns.forEach { $0.cancel() }; conns = [] }

    private func show(port: UInt16) {
        guard let ip = Self.localIP() else { note = "Apple TV nie je pripojená do siete."; return }
        let k = key.withUnsafeBytes { Data($0) }.base64EncodedString()
            .replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
        let link = "rundowntv://pair?ip=\(ip)&port=\(port)&k=\(k)"
        qr = Self.makeQR(link)
        #if targetEnvironment(simulator)          // skúška v simulátore: namiesto iPhonu pošle prihlásenie skript
        try? link.write(toFile: "/tmp/rd-pair.txt", atomically: true, encoding: .utf8)
        #endif
    }

    private func accept(_ c: NWConnection) {
        conns.append(c)
        c.start(queue: .main)
        read(c, Data())
    }

    private func read(_ c: NWConnection, _ acc: Data) {
        c.receive(minimumIncompleteLength: 1, maximumLength: 65536) { [weak self] data, _, done, err in
            guard let self = self else { return }
            var buf = acc
            if let d = data { buf.append(d) }
            if let r = buf.range(of: Data("\r\n\r\n".utf8)) {
                let head = String(data: buf[..<r.lowerBound], encoding: .utf8) ?? ""
                var len = 0
                for line in head.components(separatedBy: "\r\n") where line.lowercased().hasPrefix("content-length:") {
                    len = Int(line.dropFirst(15).trimmingCharacters(in: .whitespaces)) ?? 0
                }
                let body = buf[r.upperBound...]
                if len > 0 && len <= 60000 && body.count >= len { self.finish(c, head: head, body: Data(body.prefix(len))); return }
            }
            if done || err != nil || buf.count > 60000 { c.cancel(); return }
            self.read(c, buf)
        }
    }

    private func finish(_ c: NWConnection, head: String, body: Data) {
        var status = "400 Bad Request"
        if head.hasPrefix("POST /pair"),
           let box = try? AES.GCM.SealedBox(combined: body), let plain = try? AES.GCM.open(box, using: key),
           let o = try? JSONSerialization.jsonObject(with: plain) as? [String: String],
           let s = o["server"], let u = o["user"], let k = o["key"], !s.isEmpty, !u.isEmpty, !k.isEmpty {
            status = "200 OK"
            onPair?(s, u, k)
        }
        let resp = "HTTP/1.1 \(status)\r\nContent-Length: 2\r\nConnection: close\r\n\r\nok"
        c.send(content: Data(resp.utf8), completion: .contentProcessed { _ in c.cancel() })
    }

    static func localIP() -> String? {
        var ifa: UnsafeMutablePointer<ifaddrs>?
        guard getifaddrs(&ifa) == 0, let first = ifa else { return nil }
        defer { freeifaddrs(ifa) }
        var p: UnsafeMutablePointer<ifaddrs>? = first
        while let cur = p {
            let i = cur.pointee
            if let a = i.ifa_addr, a.pointee.sa_family == UInt8(AF_INET), (i.ifa_flags & UInt32(IFF_UP)) != 0, (i.ifa_flags & UInt32(IFF_LOOPBACK)) == 0,
               String(cString: i.ifa_name).hasPrefix("en") {
                var host = [CChar](repeating: 0, count: Int(NI_MAXHOST))
                if getnameinfo(a, socklen_t(a.pointee.sa_len), &host, socklen_t(host.count), nil, 0, NI_NUMERICHOST) == 0 {
                    let ip = String(cString: host)
                    if !ip.hasPrefix("169.254") { return ip }
                }
            }
            p = i.ifa_next
        }
        return nil
    }

    static func makeQR(_ s: String) -> UIImage? {
        let f = CIFilter.qrCodeGenerator()
        f.message = Data(s.utf8)
        f.correctionLevel = "M"
        guard let out = f.outputImage?.transformed(by: CGAffineTransform(scaleX: 12, y: 12)),
              let cg = CIContext().createCGImage(out, from: out.extent) else { return nil }
        return UIImage(cgImage: cg)
    }
}
