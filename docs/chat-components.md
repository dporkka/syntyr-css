# Conversational UI components

**Unreleased source candidate (0.3.0-alpha.5).** Load the optional chat stylesheet after core; it is not included in core or the previously published alpha.4 release. See the [chat workspace example](../examples/chat.html).

```html
<link rel="stylesheet" href="/assets/syntyr.core.css">
<link rel="stylesheet" href="/assets/syntyr.chat.css">
```

The npm source candidate exports `@syntyr/css/chat.css`. The all bundle includes the module. The CSS is MIT licensed, uses existing design tokens and requires no JavaScript. Use existing buttons, forms, native details and typography rather than introducing parallel primitives.

| Composition | Classes and attributes |
| --- | --- |
| Workspace | `syn-chat-workspace`, `syn-chat-layout`, `syn-chat-sidebar`, `syn-chat-main`, `syn-chat-header` |
| History | `syn-chat-history` with native links and `aria-current="page"` |
| Transcript | `syn-chat-transcript`, `syn-chat-message`, `syn-chat-author`, `syn-chat-content` |
| Roles | `data-syn-role="user"`, `assistant`, `tool`, `system`; always label the author visibly |
| Input | `syn-chat-composer`, `syn-chat-toolbar`, `syn-chat-attachments`, native labeled textarea and file input |
| Response | `syn-chat-actions`, `syn-chat-artifact`, `syn-chat-receipt`, `syn-chat-table` for a labeled scrollable table wrapper |
| State | `syn-chat-status` with explicit text and `data-syn-state="streaming"`, `error` or `cancelled` |

The workspace reflows according to container width. Prefer normal document scrolling on phones and when the virtual keyboard is open. Opt into a bounded transcript with `data-syn-scroll="contained"` only when useful; provide an accessible name and keyboard access to scrollable content. Do not force-scroll readers who have scrolled upward. Make controls keyboard reachable and preserve the native focus order. The streaming marker respects reduced motion, and active navigation retains an outline in forced colors.

## Host responsibilities

The module only presents states. Implement transport, upload validation, draft persistence, model selection, cancellation, retries, conversation authorization, copy, and branch operations in the host. Never treat CSS state as authorization. Render model text as text or sanitize Markdown with a strict allowlist; never inject arbitrary HTML, scripts or event handlers. Validate source URLs and artifact downloads; never expose credentials in receipts.

Keep streaming announcements separate from token updates: announce significant transitions through a concise polite status region, not every token. Use native form submission or intercept it in a host adapter; preserve IME composition and multiline input. Disable unavailable operations or explain their absence. Only announce success when the host confirms it. Receipts show observable actions and outcomes, not private reasoning.

For rich tables and preformatted code, provide a labeled, keyboard-accessible scroll region instead of forcing the entire page to overflow. Use visible status text in addition to color or motion. The example contains synthetic data, native disclosures and disabled host-dependent actions; it is not an AI service.
