//! A deliberately small, read-only SaaS dashboard. No Syntyr Rust crate,
//! runtime JavaScript, CSS compiler, external asset host, or data store.
use askama::Template;
use axum::{
    body::Bytes,
    http::{HeaderMap, Uri},
};
use axum::{
    extract::Query,
    http::{header, StatusCode},
    response::{Html, IntoResponse, Response},
    routing::get,
    Router,
};
use serde::Deserialize;
use sha2::{Digest, Sha256};
use std::io::Read;

const CORE_CSS: &str = include_str!("../../../dist/syntyr.core.css");

#[derive(Debug, Deserialize, Default)]
struct Search {
    q: Option<String>,
}

#[derive(Clone)]
struct Project {
    name: &'static str,
    owner: &'static str,
    status: &'static str,
}

const PROJECTS: [Project; 4] = [
    Project {
        name: "Customer portal",
        owner: "Morgan",
        status: "Active",
    },
    Project {
        name: "Billing",
        owner: "Avery",
        status: "Planning",
    },
    Project {
        name: "Operations",
        owner: "Taylor",
        status: "Active",
    },
    Project {
        name: "Reporting",
        owner: "Jordan",
        status: "Review",
    },
];

#[derive(Template)]
#[template(path = "dashboard.html")]
struct Dashboard {
    query: String,
    has_error: bool,
    error: &'static str,
    projects: Vec<Project>,
    result_count: usize,
    enhanced: bool,
}

fn build_dashboard(raw: Option<&str>) -> (StatusCode, Dashboard) {
    let query = raw.unwrap_or_default().trim().to_owned();
    // Limit Unicode scalar values rather than UTF-8 bytes for a predictable UX.
    let invalid = query.chars().count() > 40;
    let projects: Vec<_> = if invalid {
        Vec::new()
    } else {
        PROJECTS
            .iter()
            .filter(|project| {
                query.is_empty()
                    || project.name.to_lowercase().contains(&query.to_lowercase())
                    || project.owner.to_lowercase().contains(&query.to_lowercase())
            })
            .cloned()
            .collect()
    };
    let result_count = projects.len();
    (
        if invalid {
            StatusCode::UNPROCESSABLE_ENTITY
        } else {
            StatusCode::OK
        },
        Dashboard {
            query,
            has_error: invalid,
            error: if invalid {
                "Search must be 40 characters or fewer."
            } else {
                ""
            },
            projects,
            result_count,
            enhanced: false,
        },
    )
}

async fn index(Query(search): Query<Search>) -> Response {
    let (status, template) = build_dashboard(search.q.as_deref());
    match template.render() {
        Ok(body) => (status, Html(body)).into_response(),
        Err(_) => StatusCode::INTERNAL_SERVER_ERROR.into_response(),
    }
}

async fn css() -> impl IntoResponse {
    (
        [
            (header::CONTENT_TYPE, "text/css; charset=utf-8"),
            (header::CACHE_CONTROL, "public, max-age=3600"),
        ],
        CORE_CSS,
    )
}

fn router() -> Router {
    Router::new()
        .route("/", get(index))
        .route("/assets/syntyr.core.css", get(css))
}

// An optional read-only example, not an authentication system.
const RUNTIME_SHA: &str = "7380e0344b7f937d80ad70ededa1c28578173157ee4748be1850991491d911fd";

fn verified_runtime(raw: &[u8]) -> Result<Bytes, &'static str> {
    if raw.len() > 65536 || format!("{:x}", Sha256::digest(raw)) != RUNTIME_SHA {
        return Err("Unverified Datastar Core runtime");
    }
    Ok(Bytes::copy_from_slice(raw))
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Signals {
    q: String,
}

fn parse_signals(raw: &str) -> Result<String, &'static str> {
    if raw.len() > 4096 || !raw.trim_start().starts_with('{') {
        return Err("Invalid Datastar signals");
    }
    serde_json::from_str::<Signals>(raw)
        .map(|s| s.q)
        .map_err(|_| "Invalid Datastar signals")
}

#[derive(Template)]
#[template(path = "datastar.html", blocks = ["workspace"])]
struct DatastarPage<'a> {
    query: &'a str,
    has_error: bool,
    error: &'static str,
    projects: &'a [Project],
    result_count: usize,
    enhanced: bool,
    has_runtime: bool,
}

fn enhanced_page(view: &Dashboard, has_runtime: bool) -> DatastarPage<'_> {
    DatastarPage {
        query: &view.query,
        has_error: view.has_error,
        error: view.error,
        projects: &view.projects,
        result_count: view.result_count,
        enhanced: true,
        has_runtime,
    }
}

fn datastar_document(view: &Dashboard, has_runtime: bool) -> Result<String, askama::Error> {
    enhanced_page(view, has_runtime).render()
}

fn datastar_patch(view: &Dashboard) -> Result<String, askama::Error> {
    let html = enhanced_page(view, false).as_workspace().render()?;
    Ok(format!(
        "event: datastar-patch-elements\ndata: elements {}\n\n",
        html.replace(['\r', '\n'], " ")
    ))
}

#[derive(Deserialize, Default)]
#[serde(deny_unknown_fields)]
struct DatastarRequest {
    q: Option<String>,
    datastar: Option<String>,
}

fn valid_encoding(raw: &str) -> bool {
    let b = raw.as_bytes();
    let mut i = 0;
    while i < b.len() {
        if b[i] == b'%' {
            if i + 2 >= b.len() || !b[i + 1].is_ascii_hexdigit() || !b[i + 2].is_ascii_hexdigit() {
                return false;
            }
            i += 3;
        } else {
            i += 1;
        }
    }
    true
}

fn private_response(
    status: StatusCode,
    mime: &'static str,
    body: impl Into<axum::body::Body>,
) -> Response {
    (
        status,
        [
            (header::CONTENT_TYPE, mime),
            (header::CACHE_CONTROL, "no-store"),
            (header::VARY, "Accept"),
            (header::X_CONTENT_TYPE_OPTIONS, "nosniff"),
        ],
        body.into(),
    )
        .into_response()
}

async fn datastar_search(uri: Uri, headers: HeaderMap, has_runtime: bool) -> Response {
    let error = |status, message| private_response(status, "text/plain; charset=utf-8", message);
    if uri.to_string().len() > 16384 {
        return error(StatusCode::URI_TOO_LONG, "Request URI too long");
    }
    if !valid_encoding(uri.query().unwrap_or_default()) {
        return error(StatusCode::BAD_REQUEST, "Invalid query encoding");
    }
    let params = match Query::<DatastarRequest>::try_from_uri(&uri) {
        Ok(Query(p)) => p,
        Err(_) => return error(StatusCode::BAD_REQUEST, "Invalid query"),
    };
    let stream = headers
        .get(header::ACCEPT)
        .and_then(|v| v.to_str().ok())
        .is_some_and(|v| v.to_ascii_lowercase().contains("text/event-stream"));
    let q = if stream {
        if params.q.is_some() {
            return error(StatusCode::BAD_REQUEST, "Ambiguous query");
        }
        match params
            .datastar
            .as_deref()
            .ok_or("Missing signals")
            .and_then(parse_signals)
        {
            Ok(q) => q,
            Err(_) => return error(StatusCode::BAD_REQUEST, "Invalid Datastar signals"),
        }
    } else {
        if params.datastar.is_some() {
            return error(StatusCode::BAD_REQUEST, "Unexpected signals");
        }
        params.q.unwrap_or_default()
    };
    let (status, view) = build_dashboard(Some(&q));
    let result = if stream {
        datastar_patch(&view)
    } else {
        datastar_document(&view, has_runtime)
    };
    match result {
        Ok(body) if body.len() <= 65536 => private_response(
            if stream { StatusCode::OK } else { status },
            if stream {
                "text/event-stream; charset=utf-8"
            } else {
                "text/html; charset=utf-8"
            },
            body,
        ),
        _ => error(
            StatusCode::INTERNAL_SERVER_ERROR,
            "Rendering failed or exceeded response limit",
        ),
    }
}

fn datastar_router(runtime: Option<Bytes>) -> Router {
    let has_runtime = runtime.is_some();
    let mut app = router().route(
        "/datastar",
        get(move |uri: Uri, headers: HeaderMap| datastar_search(uri, headers, has_runtime)),
    );
    if let Some(bundle) = runtime {
        app = app.route(
            "/assets/datastar-v1.0.5.js",
            get(move || async move {
                private_response(StatusCode::OK, "text/javascript; charset=utf-8", bundle)
            }),
        );
    }
    app
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let port: u16 = std::env::var("PORT")
        .ok()
        .and_then(|value| value.parse().ok())
        .unwrap_or(3000);
    let listener = tokio::net::TcpListener::bind(("127.0.0.1", port)).await?;
    println!("Syntyr Askama/Axum starter: http://127.0.0.1:{port}");
    let app = if let Some(path) = std::env::var_os("DATASTAR_RUNTIME") {
        let mut runtime = Vec::new();
        std::fs::File::open(path)?
            .take(65537)
            .read_to_end(&mut runtime)?;
        datastar_router(Some(
            verified_runtime(&runtime).map_err(std::io::Error::other)?,
        ))
    } else {
        router()
    };
    axum::serve(listener, app).await
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_search_lists_all_projects() {
        let (status, dashboard) = build_dashboard(None);
        assert_eq!(status, StatusCode::OK);
        assert_eq!(dashboard.result_count, 4);
    }

    #[test]
    fn searches_trim_and_match_case_insensitively() {
        let (status, dashboard) = build_dashboard(Some("  mOrGaN "));
        assert_eq!(status, StatusCode::OK);
        assert_eq!(dashboard.result_count, 1);
        assert_eq!(dashboard.projects[0].name, "Customer portal");
    }

    #[test]
    fn overlong_search_returns_validation_error() {
        let (status, dashboard) = build_dashboard(Some(&"é".repeat(41)));
        assert_eq!(status, StatusCode::UNPROCESSABLE_ENTITY);
        assert!(dashboard.has_error);
        let html = dashboard.render().unwrap();
        assert!(html.contains("aria-invalid=\"true\""));
        assert!(html.contains("id=\"search-error\""));
    }

    #[test]
    fn askama_html_escapes_untrusted_search_input() {
        let (_, dashboard) = build_dashboard(Some("<script>alert(1)</script>"));
        let html = dashboard.render().unwrap();
        assert!(!html.contains("<script>"));
        assert!(
            html.contains("script") && html.contains("&"),
            "untrusted input should be HTML-escaped"
        );
    }

    #[test]
    fn unknown_query_renders_accessible_empty_state() {
        let (_, dashboard) = build_dashboard(Some("no such project"));
        assert_eq!(dashboard.result_count, 0);
        let html = dashboard.render().unwrap();
        assert!(html.contains("No matching projects"));
        assert!(html.contains("<caption>"));
    }

    #[test]
    fn embedded_syntyr_has_root_scope() {
        assert!(CORE_CSS.contains(".syn-root"));
        assert!(CORE_CSS.contains(".syn-button"));
    }
}

#[cfg(test)]
mod datastar_tests {
    use super::*;

    #[test]
    fn strict_signal_contract_and_runtime_pin() {
        assert_eq!(parse_signals(r#"{"q":"Morgan"}"#).unwrap(), "Morgan");
        for raw in [
            "{}",
            "[]",
            r#"{"q":42}"#,
            r#"{"q":"x","tenant":"other"}"#,
            r#"{"q":"x","q":"y"}"#,
            r#"{"q":"x"} trailing"#,
        ] {
            assert!(parse_signals(raw).is_err(), "accepted {raw}");
        }
        assert!(parse_signals(&"x".repeat(4097)).is_err());
        assert!(verified_runtime(b"not a trusted runtime").is_err());
    }

    #[test]
    fn patch_reuses_escaped_native_workspace_and_bounded_framing() {
        let (_, view) = build_dashboard(Some("<img>\r\nevent: injected"));
        let patch = datastar_patch(&view).unwrap();
        assert!(patch.starts_with("event: datastar-patch-elements\ndata: elements "));
        assert!(patch.contains("id=\"project-workspace\""));
        assert!(patch.contains("data-bind:q"));
        assert!(!patch.contains("<img>"));
        assert_eq!(patch.trim_end().lines().count(), 2);
        assert!(!patch.contains("<!doctype"));
        let page = datastar_document(&view, false).unwrap();
        assert!(page.contains("action=\"/datastar\""));
        assert!(!page.contains("<script"));
        assert!(datastar_document(&view, true)
            .unwrap()
            .contains("/assets/datastar-v1.0.5.js"));
    }
}

#[cfg(test)]
mod datastar_http_tests {
    use super::*;
    use axum::{
        body::{to_bytes, Body},
        http::Request,
    };
    use tower::ServiceExt;

    async fn call(path: &str, accept: &str, method: &str) -> (StatusCode, HeaderMap, String) {
        let response = datastar_router(None)
            .oneshot(
                Request::builder()
                    .uri(path)
                    .method(method)
                    .header(header::ACCEPT, accept)
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        let (parts, body) = response.into_parts();
        let bytes = to_bytes(body, 65536).await.unwrap();
        (
            parts.status,
            parts.headers,
            String::from_utf8(bytes.to_vec()).unwrap(),
        )
    }

    #[tokio::test]
    async fn native_and_sse_http_contract() {
        let (status, headers, body) = call("/datastar?q=Morgan", "text/html", "GET").await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(headers[header::CACHE_CONTROL], "no-store");
        assert!(body.contains("Customer portal"));
        assert!(!body.contains(">Billing<"));
        assert!(!body.contains("<script"));
        let (status, headers, body) = call(
            "/datastar?datastar=%7B%22q%22%3A%22Morgan%22%7D",
            "text/event-stream",
            "GET",
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(headers[header::VARY], "Accept");
        assert!(headers[header::CONTENT_TYPE]
            .to_str()
            .unwrap()
            .starts_with("text/event-stream"));
        assert!(body.starts_with("event: datastar-patch-elements\ndata: elements "));
        assert!(body.contains("Customer portal"));
        assert!(!body.contains(">Billing<"));
        assert_eq!(body.trim_end().lines().count(), 2);
        let (_, _, body) = call("/datastar", "text/html", "HEAD").await;
        assert!(body.is_empty());
        assert_eq!(
            call("/datastar", "text/html", "POST").await.0,
            StatusCode::METHOD_NOT_ALLOWED
        );
        assert_eq!(
            call("/assets/datastar-v1.0.5.js", "*/*", "GET").await.0,
            StatusCode::NOT_FOUND
        );
        assert_eq!(
            call("/datastar?q=%zz", "text/html", "GET").await.0,
            StatusCode::BAD_REQUEST
        );
        assert_eq!(
            call("/datastar?datastar=%7B%7D", "text/event-stream", "GET")
                .await
                .0,
            StatusCode::BAD_REQUEST
        );
        assert_eq!(
            call(
                "/datastar?datastar=%7B%22q%22%3A%22x%22%7D&q=x",
                "text/event-stream",
                "GET"
            )
            .await
            .0,
            StatusCode::BAD_REQUEST
        );
        assert_eq!(
            call(
                &format!("/datastar?q={}", "x".repeat(17000)),
                "text/html",
                "GET"
            )
            .await
            .0,
            StatusCode::URI_TOO_LONG
        );
    }
}
