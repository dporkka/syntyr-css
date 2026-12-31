# Syntyr editions and v1 release policy — proposed implementation baseline

Status: owner-selected commercial direction, pending exact-release, merchant, rights and legal review. This is not a sales offer, new license grant or approval to publish v1.

## Product boundaries

| Edition | Proposed price | Rights and scope |
| --- | --- | --- |
| Community | Free | Existing MIT-licensed CSS, public themes, public registry and tools under their respective licenses; unrestricted commercial and noncommercial use under MIT, no seat or project limits. |
| Pro | USD 149 one-time | One named developer, unlimited own/client end products, perpetual use of licensed downloads, 12 months of released updates. |
| Studio | USD 299 one-time | All Pro rights and approved additional website kits and local workbenches. Same perpetual-use and update model. |
| Studio Cloud | USD 29/month initial hypothesis | Subscription to hosted editor and explicitly listed capabilities; no implied perpetual right to the entire premium catalog. |
| Enterprise | Individually quoted | Written organization order, named seats, defined capabilities, term, support and separately negotiated redistribution rights if needed. |

The optional Console Kit USD 59 proposal remains a distinct legacy entry SKU, not a requirement for buying Pro. All paid offers are unavailable until commercial approval. Community is an edition label, not a relicensing of the existing public project. Preserve LICENSE and upstream notices; do not gate, reclassify or restrict previously MIT-licensed code. Independently authored competitors and normal client work are permitted. Premium-only redistribution limits apply only to separately identified rights-cleared proprietary assets. No mandatory JavaScript or account for Community CSS.

## Release sequence and evidence

1. Reconcile the current integration families, including #475, #480, #482, #478, #477, #441, #421, #428, #442 and experimental #456; inspect exact heads, ancestry and conflicts before selecting one frozen SHA. Do not treat this list as automatic merge authorization.
2. Adopt a small documented stable API, verify actual independent consumers, and preserve immutable alpha.4 assets. Separate experimental modules and their compatibility policies.
3. Verify clean consumer install, deterministic CSS/site/registry builds, security findings, actual browser and manual assistive technology, and exact-head required reviews/CI. Complete #24, #26 and #4 on current evidence, not historical claims.
4. Qualify alpha.5 before v1, including immutable checksums, migration documentation, package registry ownership, npm tarball and CDN version checks.
5. Coordinate private kit release manifests with the approved public CSS release. Marketing counts must come from the exact trusted package catalog, not stale previews. No private archive, license draft, payment secret or customer data may enter the public build.
6. Keep paid launch flags closed until secure purchase/refund/delivery, merchant identity, approved terms, tax disclosure and accessibility are established separately.

## Public wording guardrails

Use “Community — MIT licensed” for public core, “Pro — premium application source,” “Studio — Pro plus premium website source and listed local tools,” and “Studio Cloud — hosted subscription” only when the actual SKU is available. Label preview features as previews. Enterprise is a future/custom contract until a real approved offer exists. Do not claim a working backend, live AI, billing, maps or hosting merely from static UI examples.

The commercial terms proposals in the private kit and Studio repositories must be reconciled with the actual product manifest before marketing. No modification to the public MIT license is intended. The MIT permissions are summarized at https://opensource.org/license/mit; the repository LICENSE controls the covered files.
