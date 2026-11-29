//! Agent Creator's Mac shell: starts the local Node app and shows it in a
//! native window drawn by macOS's own WebKit. No browser is involved.

mod alert;
mod node;
mod server;

use std::path::PathBuf;
use std::sync::Mutex;
use tauri::window::Color;
use tauri::{Manager, RunEvent, Theme, WebviewUrl, WebviewWindowBuilder};

/// Holds the server for the app's life; taking it out stops the server.
struct ServerSlot(Mutex<Option<server::Server>>);

fn main() {
    let app = tauri::Builder::default()
        .setup(|app| {
            let server = match start_server(app.path().resource_dir()?.join("app")) {
                Ok(server) => server,
                Err(e) => {
                    eprintln!("main: {e}");
                    alert::fatal("Agent Creator could not start", &e);
                    std::process::exit(1); // a clean quit, not a crash report
                }
            };
            open_window(app, &server.url())?;
            app.manage(ServerSlot(Mutex::new(Some(server))));
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("main: could not build the app");

    app.run(|handle, event| {
        if let RunEvent::Exit = event {
            if let Some(slot) = handle.try_state::<ServerSlot>() {
                if let Ok(mut server) = slot.0.lock() {
                    server.take(); // dropping it stops the server
                }
            }
        }
    });
}

fn start_server(app_dir: PathBuf) -> Result<server::Server, String> {
    let home = std::env::var("HOME").map(PathBuf::from).map_err(|_| "main: HOME is not set".to_string())?;
    let data_dir = std::env::var("AGENT_CREATOR_HOME").map(PathBuf::from).unwrap_or_else(|_| home.join(".agent-creator"));
    let node = node::find(&app_dir, &home)
        .ok_or("Agent Creator needs Node.js 22 or newer. Install it, then open Agent Creator again.")?;
    server::Server::start(&server::Launch { node: &node, app_dir: &app_dir, data_dir: &data_dir, home: &home })
        .map_err(|e| format!("{e}. See ~/.agent-creator/app.log."))
}

fn open_window(app: &tauri::App, url: &str) -> tauri::Result<()> {
    let url: tauri::Url = url.parse().expect("main: server URL is always valid");
    let origin = url.origin();
    let mut builder = WebviewWindowBuilder::new(app, "main", WebviewUrl::External(url));
    // macOS WebKit has no prefers-reduced-transparency, so the shell passes the
    // Mac's Reduce Transparency setting on: the Sketcher chat turns solid.
    if reduce_transparency() {
        builder = builder.initialization_script(REDUCE_TRANSPARENCY_SCRIPT);
    }
    let window = builder
        // A chat link (http, https, mailto) opens in the default browser or
        // mail app; the window itself never leaves the local app.
        .on_navigation(move |to| !(to.origin() != origin && open_outside(to)))
        .on_new_window(|to, _features| {
            open_outside(&to);
            tauri::webview::NewWindowResponse::Deny
        })
        .title("Agent Creator")
        .inner_size(1200.0, 860.0)
        // Under 860 px the page switches to its one-pane layout; 640 also fits half a 13" screen.
        .min_inner_size(640.0, 640.0)
        // Let Finder drops reach the page's own dragenter/drop handlers.
        .disable_drag_drop_handler()
        .visible(false)
        .center()
        // A solid window: the window and its webview paint the app's one
        // background (src/server/public/app-background.css, #0B1410) before
        // the page arrives, so the first frame already is the final one.
        // No vibrancy, no see-through window: the Sketcher chat is the only glass.
        .background_color(APP_BACKGROUND)
        .theme(Some(Theme::Dark))
        .build()?;
    window.show()
}

/// The app's one screen background, #0B1410. Keep it equal to `--field` in
/// src/server/public/app-background.css (a test checks both).
const APP_BACKGROUND: Color = Color(11, 20, 16, 255);

/// Marks the page before it draws; new-agent.html makes `#sketcher` solid under it.
/// It runs before <html> exists, so it marks <html> the moment the parser adds it.
const REDUCE_TRANSPARENCY_SCRIPT: &str = "new MutationObserver((_, o) => { const h = document.documentElement; \
if (h) { h.setAttribute('data-reduce-transparency', ''); o.disconnect(); } }).observe(document, { childList: true });";

/// Whether macOS Reduce Transparency is on (System Settings > Accessibility >
/// Display). Read once at launch; unreadable counts as off.
fn reduce_transparency() -> bool {
    std::process::Command::new("/usr/bin/defaults")
        .args(["read", "com.apple.universalaccess", "reduceTransparency"])
        .output()
        .map(|out| out.status.success() && setting_on(&String::from_utf8_lossy(&out.stdout)))
        .unwrap_or(false)
}

fn setting_on(value: &str) -> bool {
    matches!(value.trim(), "1" | "true" | "YES")
}

/// Hands an http, https or mailto link to macOS (`open`), so it lands in the
/// user's default browser or mail app. Returns whether it was handed off.
fn open_outside(url: &tauri::Url) -> bool {
    if !external(url) {
        return false;
    }
    if let Err(e) = std::process::Command::new("/usr/bin/open").arg(url.as_str()).spawn() {
        eprintln!("main: could not open {url}: {e}");
    }
    true
}

fn external(url: &tauri::Url) -> bool {
    matches!(url.scheme(), "http" | "https" | "mailto")
}

#[cfg(test)]
mod tests {
    use super::{external, setting_on, APP_BACKGROUND, REDUCE_TRANSPARENCY_SCRIPT};

    #[test]
    fn reduce_transparency_reaches_the_chat_styles() {
        for on in ["1\n", "true", "YES"] {
            assert!(setting_on(on), "{on}");
        }
        for off in ["0\n", "", "garbage"] {
            assert!(!setting_on(off), "{off}");
        }
        let html = include_str!("../../src/server/public/new-agent.html");
        assert!(REDUCE_TRANSPARENCY_SCRIPT.contains("data-reduce-transparency"));
        assert!(html.contains("html[data-reduce-transparency] #sketcher { background: #18211C; backdrop-filter: none;"));
    }

    #[test]
    fn window_paints_the_one_shared_background() {
        let css = include_str!("../../src/server/public/app-background.css");
        let tauri::window::Color(r, g, b, a) = APP_BACKGROUND;
        assert_eq!(a, 255, "the window is solid");
        let hex = format!("--field: #{r:02X}{g:02X}{b:02X};");
        assert!(css.contains(&hex), "app-background.css must set {hex}");
    }

    #[test]
    fn only_web_and_mail_links_leave_the_app() {
        for ok in ["https://example.com/a", "http://example.com", "mailto:a@b.c"] {
            assert!(external(&ok.parse().unwrap()), "{ok}");
        }
        for no in ["file:///etc/passwd", "javascript:alert(1)", "about:blank", "tauri://localhost"] {
            assert!(!external(&no.parse().unwrap()), "{no}");
        }
    }
}
