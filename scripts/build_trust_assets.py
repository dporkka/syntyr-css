"""Generate original, standalone Community SVG trust assets and gallery."""
import argparse
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GLYPHS = {
    "card": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M6 15h5"/>',
    "wallet": '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 8h18M15 13h6v4h-6z"/>',
    "bank": '<path d="M3 9 12 3l9 6M4 10h16M6 12v6m6-6v6m6-6v6M3 21h18"/>',
    "lock": '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
    "shield": '<path d="M12 3 20 6v6c0 4-3 7-8 9-5-2-8-5-8-9V6zM8 12l3 3 5-6"/>',
    "file": '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
    "return": '<path d="M8 5 3 10l5 5M3 10h11a5 5 0 0 1 0 10h-3"/>',
    "star": '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 9.6l6.2-.9z"/>',
    "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    "truck": '<path d="M3 5h12v12H3zM15 10h4l3 4v3h-7"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>',
    "support": '<path d="M4 13v-2a8 8 0 0 1 16 0v5c0 3-2 5-6 5h-2"/><rect x="3" y="11" width="4" height="7" rx="2"/><rect x="17" y="11" width="4" height="7" rx="2"/>',
    "check": '<circle cx="12" cy="12" r="9"/><path d="m7 12 3 3 7-7"/>',
}
# Labels are descriptive templates, not attestations or provider artwork.
ASSETS = (
    ("credit-card", "Credit cards accepted", "Payment methods", "card", "Only where credit cards are accepted."),
    ("debit-card", "Debit cards accepted", "Payment methods", "card", "Only where debit cards are accepted."),
    ("digital-wallet", "Digital wallets accepted", "Payment methods", "wallet", "Only where supported wallets are accepted."),
    ("bank-transfer", "Bank transfer accepted", "Payment methods", "bank", "Only where bank transfers are supported."),
    ("instant-payment", "Instant payments", "Payment methods", "clock", "Only where the payment method supports instant payment."),
    ("secure-checkout", "Secure checkout", "Security and privacy", "lock", "Only when checkout security controls support this statement."),
    ("encrypted-connection", "Encrypted connection", "Security and privacy", "lock", "Only for connections protected by encryption."),
    ("two-factor", "Two-factor authentication", "Security and privacy", "shield", "Only where two-factor authentication is available."),
    ("privacy-policy", "Privacy policy", "Security and privacy", "file", "Link to your actual privacy policy."),
    ("security-policy", "Security policy", "Security and privacy", "shield", "Link to your actual security policy."),
    ("compliance-information", "Compliance information", "Security and privacy", "file", "Link to scoped, current compliance evidence; not a certification."),
    ("accessibility-statement", "Accessibility statement", "Security and privacy", "file", "Link to your actual accessibility statement."),
    ("refund-policy", "Refund policy", "Refunds and guarantees", "return", "Link to your current refund policy."),
    ("money-back", "Money-back guarantee", "Refunds and guarantees", "return", "Only where your terms provide a money-back guarantee."),
    ("30-day-refund", "30-day refund", "Refunds and guarantees", "clock", "Only where the published refund period is 30 days."),
    ("satisfaction", "Satisfaction guarantee", "Refunds and guarantees", "star", "Only where your published guarantee supports this claim."),
    ("easy-returns", "Easy returns", "Refunds and guarantees", "return", "Only where the actual returns process supports this claim."),
    ("cancel-anytime", "Cancel anytime", "Refunds and guarantees", "check", "Only where cancellation terms permit cancellation at any time."),
    ("free-trial", "Free trial", "Refunds and guarantees", "clock", "Disclose trial duration, eligibility and any automatic renewal."),
    ("free-shipping", "Free shipping", "Service and delivery", "truck", "Disclose applicable thresholds, territories and exclusions."),
    ("tracked-delivery", "Tracked delivery", "Service and delivery", "truck", "Only when tracking is provided."),
    ("customer-support", "Customer support", "Service and delivery", "support", "Only where customer support is offered."),
    ("24-hour-support", "24/7 support", "Service and delivery", "support", "Only when support is available around the clock every day."),
    ("warranty", "Warranty information", "Service and delivery", "file", "Link to actual warranty terms and exclusions."),
    ('verified-purchase', 'Verified purchase', 'Marketplace and social proof', 'check', 'Only for a review tied to a verified completed purchase.'),
    ('seller-verification', 'Seller verification', 'Marketplace and social proof', 'check', 'Link to the actual identity verification process and its limitations.'),
    ('buyer-protection', 'Buyer protection', 'Marketplace and social proof', 'shield', 'Link to the actual buyer protection terms, eligibility and exclusions.'),
    ('customer-reviews', 'Customer reviews', 'Marketplace and social proof', 'star', 'Link to genuine customer reviews; do not imply ratings or endorsements.'),
    ('api-available', 'API available', 'SaaS and integrations', 'file', 'Link to current API documentation and availability conditions.'),
    ('sso-available', 'SSO available', 'SaaS and integrations', 'lock', 'Only for supported sign-in methods and eligible plans.'),
    ('data-export', 'Data export', 'SaaS and integrations', 'file', 'Describe supported formats, scope and plan limitations.'),
    ('webhooks-available', 'Webhooks available', 'SaaS and integrations', 'check', 'Link to documented webhook events and delivery behavior.'),
    ('dpa-available', 'DPA available', 'Privacy and compliance information', 'file', 'Link to the actual data processing agreement and eligibility.'),
    ('subprocessor-list', 'Subprocessor list', 'Privacy and compliance information', 'file', 'Link to the current list of subprocessors.'),
    ('data-deletion', 'Data deletion', 'Privacy and compliance information', 'return', 'Explain actual deletion processes, retention and lawful exceptions.'),
    ('security-documentation', 'Security documentation', 'Privacy and compliance information', 'shield', 'Link to current security documentation; not a certification.'),
)
BRANDS = (
    ("Visa", "https://merchantsignage.visa.com/brandguidelines"),
    ("Mastercard", "https://www.mastercard.com/brandcenter/us/en/download-artwork.html"),
    ("Stripe: official Powered by Stripe badge and brand assets", "https://stripe.com/newsroom/information"),
    ("Apple Pay", "https://developer.apple.com/apple-pay/marketing/"),
    ("Google Pay", "https://developers.google.com/pay/api/web/guides/brand-guidelines"),
    ("Stripe: accepted card marks and provider links", "https://support.stripe.com/questions/where-to-find-logos-for-accepted-credit-card-types"),
    ("PayPal: merchant checkout and button guidance", "https://developer.paypal.com/payment-links-buttons/customize/"),
    ("American Express: merchant signage", "https://www.americanexpress.com/en-us/business/merchant/supplies/"),
    ("Discover: digital acceptance marks", "https://www.discoverglobalnetwork.com/resources/businesses/signage/"),
    ("App Store: official badges and usage agreement", "https://developer.apple.com/app-store/marketing/guidelines/"),
    ("Google Play: official badge builder", "https://google.play/business/brand-and-marketing/"),
    ("PCI SSC: official seal policy", "https://www.pcisecuritystandards.org/faqs/1325/"),
)

# Resource metadata is intentionally separate from the MIT SVG inventory.
# A verified source is not permission to redistribute the linked artwork.
PROVIDER_POLICY = (
    ("visa", "Use official Visa artwork and follow the merchant brand guidelines; represent only actual acceptance.", "2026-12-04"),
    ("mastercard", "Use Mastercard-provided artwork for brands actually accepted; comply with merchant acceptance and display rules.", "2026-12-04"),
    ("stripe", "Use official Powered by Stripe artwork subject to Stripe's Marks Usage Agreement.", "2026-12-04"),
    ("apple-pay", "Use the Apple Pay mark only in connection with Apple Pay payment options.", "2026-12-04"),
    ("google-pay", "Use approved acceptance marks; payment buttons must invoke the Google Pay API.", "2026-12-04"),
    ("stripe-card-marks", "Stripe links to card-mark resources; check each network’s applicable terms independently.", "2026-12-04"),
    ("paypal", "Use the official PayPal checkout/button builder and applicable terms; customization guidance is not an artwork redistribution grant.", "2026-12-04"),
    ("amex", "Obtain digital signage through the official merchant supplies catalog; confirm eligibility and usage terms.", "2026-12-04"),
    ("discover", "Obtain digital checkout acceptance marks from Discover’s official signage resource; represent actual acceptance.", "2026-12-04"),
    ("app-store", "Promote actual App Store availability; observe the marketing agreement.", "2026-12-04"),
    ("google-play", "Use the official Google Play badge builder to promote actual app availability; Google trademarks are not open-source assets.", "2026-12-04"),
    ("pci-ssc", "PCI SSC does not issue a generic PCI DSS compliant merchant seal, mark or logo; consult FAQ 1325 instead.", "2026-12-04"),
)

PROVIDER_GUIDANCE = {
    "mastercard": "https://www.mastercard.com/brandcenter/us/en/faq.html",
    "amex": "https://www.americanexpress.com/en-us/business/merchant/supplies/products/digitalsigns/",
    "google-play": "https://developer.android.com/distribute/marketing-tools/brand-guidelines",
}

def provider_resources():
    return [
        dict(id=ident, name=name, source=url, condition=condition,
             reviewed_on=reviewed, guidance_source=PROVIDER_GUIDANCE.get(ident, url),
             license="provider-specific terms",
             delivery="guidance-only" if ident == "pci-ssc" else "official-source-only",
             redistribution_verified=False)
        for (name, url), (ident, condition, reviewed) in zip(BRANDS, PROVIDER_POLICY, strict=True)
    ]

def svg(label, glyph, badge):
    title = html.escape(label)
    body = GLYPHS[glyph]
    if not badge:
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" role="img" aria-label="{title}"><title>{title}</title><g fill="none" stroke="#334155" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{body}</g></svg>\n'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 264 48" width="264" height="48" role="img" aria-label="{title}"><title>{title}</title><rect x="0.5" y="0.5" width="263" height="47" rx="8" fill="#f8fafc" stroke="#cbd5e1"/><g transform="translate(12 12)" fill="none" stroke="#334155" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{body}</g><text x="46" y="29" font-family="system-ui,sans-serif" font-size="14" font-weight="600" fill="#0f172a">{title}</text></svg>\n'

PALETTES = {
    "dark": {"#f8fafc": "#0f172a", "#cbd5e1": "#64748b", "#334155": "#e2e8f0", "#0f172a": "#f8fafc"},
    "mono": {"#f8fafc": "#ffffff", "#cbd5e1": "#333333", "#334155": "#111111", "#0f172a": "#111111"},
}

def variant(content, theme):
    # One pass prevents replacement values from being remapped.
    import re
    return re.sub(r"#[0-9a-f]{6}", lambda m: PALETTES[theme].get(m[0], m[0]), content)

def seal(label, glyph, shape):
    title = html.escape(label)
    backgrounds = {
        "circle": '<circle cx="100" cy="100" r="96" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>',
        "shield": '<path d="M100 5 190 28v68c0 43-39 77-90 99C49 173 10 139 10 96V28z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>',
        "ribbon": '<path d="M45 125 30 196l40-20 30 18 30-18 40 20-15-71z" fill="#cbd5e1"/><circle cx="100" cy="84" r="78" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>',
    }
    words = label.split()
    if len(words) > 1:
        split = min(range(1, len(words)), key=lambda i: abs(len(" ".join(words[:i]))-len(" ".join(words[i:]))))
        lines = [" ".join(words[:split]), " ".join(words[split:])]
    else:
        lines = words
    text = "".join(f'<text x="100" y="{101+i*19}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" font-weight="600" fill="#0f172a">{html.escape(line)}</text>' for i,line in enumerate(lines))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200" role="img" aria-label="{title}"><title>{title}</title>{backgrounds[shape]}<g transform="translate(82 42) scale(1.5)" fill="none" stroke="#334155" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{GLYPHS[glyph]}</g>{text}</svg>\n'

def outputs():
    result = {}
    manifest = []
    sections = {}
    for ident, label, category, glyph, condition in ASSETS:
        entry = dict(id=ident, label=label, category=category, condition=condition, icon=ident+'-icon.svg', badge=ident+'-badge.svg')
        entry["variants"] = {}
        manifest.append(entry)
        cards = []
        for kind in ("badge", "icon"):
            name = entry[kind]
            content = svg(label, glyph, kind == "badge")
            result["assets/trust/" + name] = content
            for theme in PALETTES:
                vname = name.removesuffix(".svg") + "-" + theme + ".svg"
                result["assets/trust/" + vname] = variant(content, theme)
                entry["variants"][kind + "-" + theme] = vname
            href = "../assets/trust/" + name
            width, height = (264, 48) if kind == "badge" else (24, 24)
            embed = f'<img src="/assets/trust/{name}" alt="{html.escape(label)}" width="{width}" height="{height}">'
            # No external dependency; editable snippets remain selectable without JS.
            cards.append(f'<div class="asset-variant"><img src="{href}" alt="{html.escape(label)} ({kind})" width="{width}" height="{height}"><a href="{href}" download>Download {kind} SVG</a><details><summary>Embed {kind}</summary><label>HTML image (self-host file)<textarea readonly rows="3">{html.escape(embed)}</textarea></label><button type="button" hidden>Copy HTML</button><label>Inline SVG<textarea readonly rows="4">{html.escape(content.strip())}</textarea></label><button type="button" hidden>Copy SVG</button></details></div>')
        if category == "Refunds and guarantees":
            for shape in ("circle", "shield", "ribbon"):
                name = ident + "-" + shape + ".svg"
                result["assets/trust/" + name] = seal(label, glyph, shape)
                entry["variants"][shape] = name
        variants = " ".join(f'<a href="../assets/trust/{name}" download>{html.escape(key.replace("-", " "))}</a>' for key, name in entry["variants"].items())
        cards.append(f'<details><summary>More styles ({len(entry["variants"])})</summary><p>{variants}</p></details>')
        sections.setdefault(category, []).append(f'<article class="asset-card" id="trust-{html.escape(ident)}"><h3>{html.escape(label)}</h3><p>{html.escape(condition)}</p>{"".join(cards)}</article>')
    result["assets/trust/manifest.json"] = json.dumps({"version": 1, "license": "MIT", "assets": manifest}, indent=2, ensure_ascii=False) + "\n"
    result["assets/trust/editor-data.mjs"] = "export const assets = " + json.dumps([dict(id=i,label=l,glyph=GLYPHS[g],condition=c) for i,l,_,g,c in ASSETS], ensure_ascii=False) + ";\n"
    groups = "".join(f'<section><h2>{html.escape(category)}</h2><div class="asset-grid">{"".join(cards)}</div></section>' for category, cards in sections.items())
    providers = provider_resources()
    result["assets/trust/provider-rights.json"] = json.dumps(
        {"schema_version": 1, "scope": "resource metadata only; no artwork or redistribution grant",
         "resources": providers}, indent=2, ensure_ascii=False) + "\n"
    links = "".join(
        f'<li><a href="{html.escape(r["source"])}">{html.escape(r["name"])}</a> — '
        f'{html.escape(r["condition"])} <small>Redistribution not verified; '
        + (f'official resource checked {r["reviewed_on"]}.' if r["reviewed_on"] else 'source verification pending.')
        + '</small></li>' for r in providers
    )
    result["docs/trust-assets.html"] = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Original embeddable SVG payment, privacy, refund and service badges and icons."><title>Trust badges and payment icons — Syntyr</title><link rel="canonical" href="https://syntyr-css.pages.dev/docs/trust-assets"><link rel="stylesheet" href="../dist/syntyr.core.css"><link rel="stylesheet" href="trust-assets.css"><script src="trust-assets.js" defer></script><script type="module" src="trust-asset-editor.mjs"></script><script type="module" src="trust-collection-editor.mjs"></script></head>
<body class="syn-root syn-page" data-syn-theme="studio"><main class="asset-shell"><nav aria-label="Breadcrumb"><a href="../index.html">Syntyr</a> / <a href="design-resources.html">Design resources</a></nav><h1>Trust badges &amp; payment icons</h1><p>{len(ASSETS)} original MIT-licensed Community templates with {sum(name.endswith(".svg") for name in result)} downloadable SVGs. Download SVG images or copy inline SVG and HTML. No Syntyr runtime is required to embed them.</p><p>These are templates, not evidence of security, certification or a guarantee. No official certification seal or provider artwork is included. Use only when the stated condition is true. Link claims to actual policies or evidence.</p><p><a href="../assets/trust/manifest.json">Machine-readable asset manifest</a> · <a href="../LICENSE">MIT license</a></p><label id="asset-search-label" hidden>Search assets <input id="asset-search" type="search" placeholder="Refund, card, privacy…"></label><p id="asset-status" role="status"></p><section id="asset-editor" hidden><h2>Customize an original badge</h2><p>Local preview and export. Custom labels are your own claims; verify them before publishing.</p><div class="asset-controls"><label>Template<select id="edit-template"></select></label><label>Language<select id="edit-locale"><option value="en">English</option><option value="pt-BR">Português (Brasil)</option><option value="es">Español</option><option value="fr">Français</option><option value="de">Deutsch</option></select></label><label>Label<input id="edit-label" maxlength="80"></label><label>Shape<select id="edit-shape"><option value="bar">Bar</option><option value="circle">Circle</option><option value="shield">Shield</option><option value="ribbon">Ribbon</option></select></label><label>Appearance<select id="edit-theme"><option value="light">Light</option><option value="dark">Dark</option><option value="mono">Monochrome</option></select></label><label>Accent color<input id="edit-accent" type="color" value="#334155"></label><label>Raster scale<select id="edit-scale"><option value="1">1×</option><option value="2" selected>2×</option><option value="3">3×</option></select></label></div><p id="edit-condition"></p><div class="asset-preview"><img id="edit-preview" alt="Badge preview"></div><label>Inline SVG<textarea id="edit-code" readonly rows="4"></textarea></label><div class="asset-actions"><button type="button" id="edit-copy">Copy SVG</button><button type="button" data-export="svg">Download SVG</button><button type="button" data-export="png">Download PNG</button><button type="button" data-export="webp">Download WebP</button></div><p id="edit-status" role="status"></p><h3>Compose a trust bar</h3><p>Choose the original claims that apply to your site, then copy the responsive HTML. Self-host the matching assets.</p><div id="bar-choices"></div><label>Trust bar HTML<textarea id="bar-code" readonly rows="4"></textarea></label><button type="button" id="bar-copy">Copy trust bar</button><section id="collection-tools" hidden><h3>Export a reusable trust collection</h3><p>Select claims that apply to your business above. Presets are examples, not attestations. Exports use the selected language, appearance and shape; raster ZIPs use the raster scale above. React exports embed original SVG data URLs (check your image CSP); your custom single-badge text is not applied to the collection.</p><label>Layout<select id="collection-layout"><option value="checkout">Checkout</option><option value="pricing">SaaS pricing</option><option value="footer">Footer</option></select></label><button type="button" id="collection-preset">Apply example selection</button><label>Collection HTML<textarea id="collection-html" readonly rows="4"></textarea></label><div class="asset-actions"><button type="button" id="collection-copy">Copy section HTML</button><button type="button" id="collection-zip">Download SVG collection ZIP</button><button type="button" id="collection-sprite">Download SVG sprite</button><button type="button" id="collection-json">Save collection JSON</button><button type="button" id="collection-png">Download PNG ZIP</button><button type="button" id="collection-webp">Download WebP ZIP</button><button type="button" id="collection-jsx">Download React JSX</button><button type="button" id="collection-tsx">Download React TSX</button></div><label>Restore collection JSON<input id="collection-import" type="file" accept=".json,application/json"></label><p id="collection-status" role="status"></p></section></section>{groups}<section><h2>Official payment marks and compliance guidance</h2><p>Obtain authorized marks directly from providers. Do not recolor, redraw or redistribute third-party marks under Syntyr's MIT license. PCI SSC does not issue a generic merchant compliance seal.</p><p><a href="../assets/trust/provider-rights.json">Machine-readable provider rights registry</a>. Source verification is not legal approval or permission to redistribute.</p><ul>{links}</ul></section></main></body></html>
"""
    return result

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    stale = []
    for name, content in outputs().items():
        path = ROOT / name
        if args.check:
            if not path.is_file() or path.read_text() != content:
                stale.append(name)
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content)
    if stale:
        print("Stale trust assets:", *stale)
        return 1
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
