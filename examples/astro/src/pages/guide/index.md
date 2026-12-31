---
layout: ../../layouts/Article.astro
title: "Content-first styling"
description: "Style Markdown with Syntyr's semantic bundle."
---

Syntyr styles ordinary HTML generated from Markdown without requiring browser JavaScript.

## Content that reads well

- Use meaningful headings.
- Write descriptive links.
- Keep code and tables readable at narrow widths.

> Build-time tools produce HTML; CSS supplies the visual system.

| Asset | Purpose |
| --- | --- |
| Semantic bundle | Tokens, components and semantic HTML |
| Markdown | Portable content |

```html
<article class="syn-semantic syn-prose">Content that is intentionally long enough to exercise horizontal code scrolling at narrow viewport widths.</article>
```
