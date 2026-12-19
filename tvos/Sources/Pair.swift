import SwiftUI
import Network
import CoreImage.CIFilterBuiltins

/// Čaká v domácej sieti na prihlásenie z telefónu (Rundown Companion po naskenovaní QR kódu).
final class PairServer: ObservableObject {
    @Published var qr: UIImage?
    @Published var address = ""
    @Published var code = ""
    var onPair: ((String, String, String) -> Void)?
    private var listener: NWListener?
    private var conns: [NWConnection] = []

    func start() {
        guard listener == nil else { return }
        code = String(Int.random(in: 100000...999999))
        guard let l = try? NWListener(using: .tcp, on: .any) else { return }
        listener = l
        l.stateUpdateHandler = { [weak self] st in
            if case .ready = st, let port = l.port?.rawValue { DispatchQueue.main.async { self?.show(port: port) } }
        }
        l.newConnectionHandler = { [weak self] c in self?.accept(c) }
        l.start(queue: .main)
    }

    func stop() { listener?.cancel(); listener = nil; conns.forEach { $0.cancel() }; conns = [] }

    private func show(port: UInt16) {
        guard let ip = Self.localIP() else { address = "Apple TV nie je pripojená do siete."; return }
        address = "\(ip):\(port)"
        qr = Self.makeQR("rundowntv://pair?ip=\(ip)&port=\(port)&code=\(code)")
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
                for line in head.split(separator: "\r\n") where line.lowercased().hasPrefix("content-length:") {
                    len = Int(line.split(separator: ":")[1].trimmingCharacters(in: .whitespaces)) ?? 0
                }
                let body = buf[r.upperBound...]
                if body.count >= len { self.finish(c, head: head, body: Data(body.prefix(len))); return }
            }
            if done || err != nil || buf.count > 60000 { c.cancel(); return }
            self.read(c, buf)
        }
    }

    private func finish(_ c: NWConnection, head: String, body: Data) {
        var status = "400 Bad Request"
        if head.hasPrefix("POST /pair"),
           let o = try? JSONSerialization.jsonObject(with: body) as? [String: Any],
           (o["code"] as? String) == code,
           let s = o["server"] as? String, let u = o["user"] as? String, let k = o["key"] as? String, !s.isEmpty, !u.isEmpty, !k.isEmpty {
            status = "200 OK"
            DispatchQueue.main.async { self.onPair?(s, u, k) }
        }
        let resp = "HTTP/1.1 \(status)\r\nContent-Length: 2\r\nConnection: close\r\n\r\nok"
        c.send(content: Data(resp.utf8), completion: .contentProcessed { _ in c.cancel() })
    }

    static func localIP() -> String? {
        var ifa: UnsafeMutablePointer<ifaddrs>?
        guard getifaddrs(&ifa) == 0, let first = ifa else { return nil }
        defer { freeifaddrs(ifa) }
        var best: String?
        var p: UnsafeMutablePointer<ifaddrs>? = first
        while let cur = p {
            let i = cur.pointee
            if let a = i.ifa_addr, a.pointee.sa_family == UInt8(AF_INET), (i.ifa_flags & UInt32(IFF_UP)) != 0, (i.ifa_flags & UInt32(IFF_LOOPBACK)) == 0 {
                var host = [CChar](repeating: 0, count: Int(NI_MAXHOST))
                if getnameinfo(a, socklen_t(a.pointee.sa_len), &host, socklen_t(host.count), nil, 0, NI_NUMERICHOST) == 0 {
                    let ip = String(cString: host)
                    if String(cString: i.ifa_name).hasPrefix("en") && !ip.hasPrefix("169.254") { best = best ?? ip }
                }
            }
            p = i.ifa_next
        }
        return best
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
