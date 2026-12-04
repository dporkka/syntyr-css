# Optional MapLibre integration (MIT)

## Optional MIT MapLibre same-schema theme adapter

The source-only [theme adapter](https://github.com/dporkka/syntyr-css/blob/main/integrations/maplibre/theme-adapter.mjs)
reads the existing seven public Geo CSS roles from an explicit palette and
applies only host-allowlisted color paint properties to an already initialized
MapLibre style. No provider or premium palette assets are included. It is not
part of the published CSS runtime or npm exports in this candidate.

```js
import {readGeoColors, applyGeoColors} from './theme-adapter.mjs';
const colors = readGeoColors(getComputedStyle(shell));
applyGeoColors(map, colors, [
  {id: 'water', role: 'water', property: 'fill-color'},
  {id: 'roads', role: 'road', property: 'line-color'}
]);
```

Use actual layer IDs from the authorized style. Explicit #RGB/#RRGGBB values
are supported; mixed CSS colors must be resolved by the host first. Bind
basemap layers only, not inventory status or data-driven operational layers.
The adapter validates all bindings before mutation and attempts rollback on
synchronous write errors. It does not call setStyle, change data sources,
filters, feature state, camera, or listeners. It does not implement provider
switching, asynchronous tile error recovery, or attribution management.
Real-renderer qualification is required before adopting this in production.
