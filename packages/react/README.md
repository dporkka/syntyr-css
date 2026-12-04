# Optional @syntyr/react (unpublished experimental package)

Small typed React components over Syntyr's existing CSS classes.
No runtime state, providers or browser globals. React is a peer dependency.
The package is private until the integration fixtures pass and its API is reviewed.

Build and test: `npm install && npm test`.
Consume via a local file dependency after building; import
`@syntyr/css/core.css` separately from your application entrypoint.

Exports: SyntyrRoot, Button, Card, Badge, Input, Select, Textarea.
Optional source-candidate exports: MotionButton (shimmer, ripple, gradient border,
sliding arrow and explicit busy state) with `syntyr.motion.css`; BentoGrid and
ImageBentoCard with `syntyr.recipes.css`. Load these modules only when using
the corresponding components. Image assets remain application-owned.
Busy disables the native button and adds a decorative loader; applications
still own requests and status announcements.
These wrappers are optional. Interactive widgets stay in the application,
native HTML, or independently maintained behavior libraries.

Copy-owned distribution: the public source-candidate registry item
`react-primitives` embeds this exact `src/index.tsx` and the MIT license.
The framework guide documents the direct download and CSS dependency.
