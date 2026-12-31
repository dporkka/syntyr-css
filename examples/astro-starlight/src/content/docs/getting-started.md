---
title: Getting started
description: Use the Syntyr visual contract with Starlight.
---

## Install and style

Configure the local CSS bridge using Starlight's customCss setting.
The bridge uses Studio in light mode and Noir in dark mode.

| Token | Role |
| --- | --- |
| Surface | Navigation and sidebar |
| Accent | Links and focus |
| Text | Reading contrast |

:::tip
Keep Starlight's own components and accessibility behavior intact.
:::

```js
const settings = { framework: 'starlight', styling: 'syntyr', rendering: 'static' };
```
