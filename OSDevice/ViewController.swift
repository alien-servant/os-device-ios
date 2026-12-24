import UIKit
import WebKit
import UniformTypeIdentifiers

class ViewController: UIViewController, WKScriptMessageHandler, UIDocumentPickerDelegate {
    private var webView: WKWebView!
    private var pendingDrive = "auto"

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.userContentController.add(self, name: "osdevice")
        webView = WKWebView(frame: view.bounds, configuration: config)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        view.addSubview(webView)
        if let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "www") {
            webView.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        }
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let type = body["type"] as? String else { return }
        pendingDrive = (body["drive"] as? String) ?? "auto"
        if type == "pickFile" {
            let types: [UTType] = [.data, .item]
            let picker = UIDocumentPickerViewController(forOpeningContentTypes: types, asCopy: true)
            picker.delegate = self
            picker.allowsMultipleSelection = false
            present(picker, animated: true)
        } else if type == "download", let s = body["url"] as? String, let url = URL(string: s) {
            download(url: url)
        }
    }

    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        guard let url = urls.first else { return }
        installAndBoot(fileURL: url)
    }

    private func osFilesDir() -> URL {
        let docs = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        let dir = docs.appendingPathComponent("OSFiles", isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir
    }

    private func download(url: URL) {
        js("setStatus('Downloading OS file...')")
        URLSession.shared.downloadTask(with: url) { [weak self] tmp, _, error in
            DispatchQueue.main.async {
                guard let self = self else { return }
                if let error = error {
                    self.js("setStatus('Download failed: \(Self.esc(error.localizedDescription))')")
                    return
                }
                guard let tmp = tmp else { return }
                let dest = self.osFilesDir().appendingPathComponent(url.lastPathComponent.isEmpty ? "downloaded.img" : url.lastPathComponent)
                try? FileManager.default.removeItem(at: dest)
                do {
                    try FileManager.default.copyItem(at: tmp, to: dest)
                    self.sendToJS(fileURL: dest)
                } catch {
                    self.js("setStatus('Save failed: \(Self.esc(error.localizedDescription))')")
                }
            }
        }.resume()
    }

    private func installAndBoot(fileURL: URL) {
        let dest = osFilesDir().appendingPathComponent(fileURL.lastPathComponent)
        if dest.path != fileURL.path {
            try? FileManager.default.removeItem(at: dest)
            do { try FileManager.default.copyItem(at: fileURL, to: dest) }
            catch {
                js("setStatus('Install failed: \(Self.esc(error.localizedDescription))')")
                return
            }
        }
        sendToJS(fileURL: dest)
    }

    private func sendToJS(fileURL: URL) {
        guard let data = try? Data(contentsOf: fileURL) else {
            js("setStatus('Could not read OS file')"); return
        }
        let name = fileURL.lastPathComponent
        js("beginImport('\(Self.esc(name))','\(Self.esc(pendingDrive))',\(data.count))")
        let chunkSize = 384 * 1024
        var offset = 0
        func next() {
            if offset >= data.count {
                js("finishImport()")
                return
            }
            let end = min(offset + chunkSize, data.count)
            let b64 = data.subdata(in: offset..<end).base64EncodedString()
            offset = end
            webView.evaluateJavaScript("importChunk('\(b64)')") { _, _ in next() }
        }
        next()
    }

    private func js(_ code: String) { webView.evaluateJavaScript(code, completionHandler: nil) }
    private static func esc(_ s: String) -> String {
        s.replacingOccurrences(of: "\\", with: "\\\\").replacingOccurrences(of: "'", with: "\\'")
            .replacingOccurrences(of: "\n", with: " ")
    }
}
