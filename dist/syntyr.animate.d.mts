/** Optional, dependency-free animation primitives for browser DOM elements. */
export type SyntyrAnimationPreset =
  | 'fade' | 'enter' | 'scale'
  | 'fade-in-up' | 'fade-out-up' | 'slide-out-up' | 'fade-in-down' | 'fade-out-down' | 'slide-out-down' | 'fade-in-left' | 'fade-out-left' | 'slide-out-left' | 'fade-in-right' | 'fade-out-right' | 'slide-out-right' | 'page-fade-in' | 'page-fade-out'
  | 'fade-in' | 'fade-out'
  | 'slide-up' | 'slide-down' | 'slide-left' | 'slide-right'
  | 'zoom-in' | 'zoom-out' | 'pop' | 'bounce' | 'pulse'
  | 'shake' | 'rotate-in' | 'flip-in' | 'rotate';
export type SyntyrAnimationDirection = 'up' | 'down' | 'left' | 'right';

export interface SyntyrAnimationOptions {
  /** Milliseconds. Falls back to --syn-motion-duration or 220ms. */
  duration?: number;
  /** Milliseconds before playback. */
  delay?: number;
  easing?: string;
  direction?: SyntyrAnimationDirection;
  /** CSS length, e.g. '1rem'. */
  distance?: string;
  scaleFrom?: string | number;
  /** Degrees for the rotate preset; negative values reverse its spin. Defaults to 360. */
  rotation?: number;
  /** Positive finite playback multiplier. 0.5 = half speed, 2 = double speed. */
  speed?: number;
  /** Number of cycles, at least 1, or Infinity. Defaults to --syn-animation-iterations / 1. */
  iterations?: number;
  /** Shorthand for infinite repetition; cannot combine true with iterations. */
  loop?: boolean;
  /** Native WAAPI iteration direction; separate from entrance direction. */
  iterationDirection?: 'normal' | 'reverse' | 'alternate' | 'alternate-reverse';
}

export interface SyntyrStaggerOptions extends SyntyrAnimationOptions {
  /** Milliseconds between elements; fallback --syn-motion-stagger / 65ms. */
  interval?: number;
}

export declare function animate(
  element: Element | null | undefined,
  preset?: SyntyrAnimationPreset,
  options?: SyntyrAnimationOptions,
): Animation | null;

export declare function stagger(
  elements: Iterable<Element> | null | undefined,
  preset?: SyntyrAnimationPreset,
  options?: SyntyrStaggerOptions,
): Array<Animation | null>;

export declare function observeReveals(root?: Document | Element | null): () => void;

/** Track remaining scrollable content and update the wrapper's visual cue. */
export declare function observeScrollCue(
  wrapper: HTMLElement,
  scroller: HTMLElement,
  options?: {axis?: 'horizontal' | 'vertical'; content?: Element; edges?: boolean},
): {refresh(): void; disconnect(): void};

/** Enhance a same-document update; resolves once the host update is complete. */
export declare function transitionPage(update: () => void | Promise<void>, doc?: Document): Promise<void>;
