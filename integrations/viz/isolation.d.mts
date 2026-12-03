/** Restricted plain flowchart source; throws on unsupported syntax. */
export function validatePreviewSource(source: string): string;
/** Trusted, verified local classic Mermaid bundle only. */
export function makePreviewDocument(bundle: string): Promise<string>;
export function mountMermaidPreview(container: HTMLElement, bundle: string, source: string, options?: {dark?: boolean; timeout?: number}): Promise<HTMLIFrameElement>;
