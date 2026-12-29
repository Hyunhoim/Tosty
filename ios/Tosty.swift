import SwiftUI
import WebKit

@main
struct TostyApp: App {
    var body: some Scene {
        WindowGroup { StudyView().preferredColorScheme(.light) }
    }
}

struct StudyView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.userContentController.addUserScript(WKUserScript(
            source: "window.tostyIOS = true", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        let view = WKWebView(frame: .zero, configuration: config)
        view.uiDelegate = context.coordinator
        view.navigationDelegate = context.coordinator
        view.scrollView.contentInsetAdjustmentBehavior = .never
        let home = Bundle.main.url(forResource: "index", withExtension: "html")!
        view.loadFileURL(home, allowingReadAccessTo: home.deletingLastPathComponent())
        return view
    }

    func updateUIView(_ view: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate {
        private func isLocal(_ url: URL?) -> Bool {
            guard let url, url.isFileURL, let root = Bundle.main.resourceURL else { return false }
            return url.standardizedFileURL.path.hasPrefix(root.path + "/")
        }

        func webView(_ view: WKWebView, decidePolicyFor action: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            decisionHandler(isLocal(action.request.url) ? .allow : .cancel)
        }

        func webView(_ view: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin,
                     initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType,
                     decisionHandler: @escaping (WKPermissionDecision) -> Void) {
            decisionHandler(frame.isMainFrame && type == .microphone && isLocal(view.url) ? .prompt : .deny)
        }

        func webView(_ view: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                     initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
            guard let presenter = view.window?.rootViewController, presenter.presentedViewController == nil
            else { completionHandler(false); return }
            let alert = UIAlertController(title: "Tosty", message: message, preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "취소", style: .cancel) { _ in completionHandler(false) })
            alert.addAction(UIAlertAction(title: "확인", style: .default) { _ in completionHandler(true) })
            presenter.present(alert, animated: true)
        }

        #if targetEnvironment(simulator)
        func webView(_ view: WKWebView, didFinish navigation: WKNavigation!) {
            guard ProcessInfo.processInfo.arguments.contains("--smoke") else { return }
            let check = """
            window.tostyIOS && document.querySelectorAll('nav a').length === 4 &&
            document.querySelector('#main').innerText.includes('파트별 연습') &&
            practiceBank.flat().length === 500 && mockBank.flat().length === 250 &&
            typeof MediaRecorder === 'function' && !!navigator.mediaDevices?.getUserMedia
            """
            view.evaluateJavaScript(check) { result, _ in
                let marker = URL.documentsDirectory.appendingPathComponent("launch.txt")
                let state = (result as? Bool) == true ? "ready" : "failed"
                try? state.write(to: marker, atomically: true, encoding: .utf8)
            }
        }
        #endif
    }
}
