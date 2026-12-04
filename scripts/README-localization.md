# Localization maintenance

The public static site has English, Brazilian Portuguese, Spanish, Simplified Chinese, Japanese, German, French and Arabic entry points. Only homepages and quickstarts have localized substantive copy; search is localized with English fallbacks for documentation and individual examples. The canonical English catalogs remain authoritative. Do not advertise a fully translated catalog, editor, private product or published version.

## Editorial workflow

1. Change English quickstart/search source in `scripts/localized_discovery.py` and update the corresponding translation keys in the same change. New locale packs are in `scripts/locale_expansion.py`; Brazilian Portuguese and Spanish homepages remain in `scripts/localized_site.py`.
2. Review each translated string for technical accuracy and terminology. Keep stable CSS names, tokens and example identifiers unchanged. Translation tools may draft text but must not automatically publish it or receive customer/premium content.
3. For a reviewed English source revision, record `scripts.locale_integrity.revision(TEXT["en"])` in `metadata/locale-revisions.json` for each locale actually reviewed. A digest is a source revision, not proof of independent linguistic review. The build rejects stale or incomplete keys; this gate does not detect semantic errors, and currently does not fingerprint the full English homepage or all guides.
4. Keep native navigation and explicit English fallback labels. No forced IP, browser-language or user-agent redirect. Only translated equivalents receive reciprocal hreflang. Internal search remains noindex,follow.
5. Run localization Python tests, Node search and shortcut tests, deterministic static build/check and the local browser acceptance script. Require independent review and exact-head CI before protected merge. Coordinate changes to the public allowlist with motion, SVG/trust and release branches.

## Indexing and metrics (operator gates)

After an authorized deployment, verify the canonical domain in Search Console and Bing Webmaster Tools using an authorized owner account. Submit the generated sitemap; inspect actual status/canonical/hreflang for each language. Track indexed pages, non-branded impressions, clicks and CTR by language, landing page and week. Do not report indexing until verified. No verification tokens, third-party scripts or production analytics are added here.

If approved separately, first-party aggregate measurement should use fixed event names (search interaction, zero-result count, catalog navigation, release download link, product interest link) with locale and coarse page category. Never send raw search text, snippets, editor inputs, URLs containing user data, IP-derived identity, customer data, or persistent cross-site identifiers. Decide consent, retention and deployment authority before implementation.

## Remaining scope

Translate canonical catalog and block controls, labels, filters and result messages; add reviewed example labels and per-language terminology. Expand free tools, comparison/integration articles and private Pro/Studio interfaces separately. Implement explicit language preference with no automatic crawl redirects. Extend agent docs only when translated resources are stable. Consolidate active motion and SVG/trust branches after their exact-head reviews, then regenerate from their canonical sources.
