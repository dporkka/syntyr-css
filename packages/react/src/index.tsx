import { forwardRef } from "react";
import type { ComponentPropsWithoutRef, CSSProperties } from "react";

// Server-safe, presentational JSX: no hooks, globals or CSS side-effect imports.
// The consuming application imports @syntyr/css/core.css once in its root.
function classes(...names: Array<string | undefined | false>) {
  return names.filter(Boolean).join(" ");
}

export type SyntyrRootProps = ComponentPropsWithoutRef<"div"> & {
  theme?: string;
};
export const SyntyrRoot = forwardRef<HTMLDivElement, SyntyrRootProps>(
  function SyntyrRoot({ theme = "studio", className, ...props }, ref) {
    return <div {...props} ref={ref} className={classes("syn-root", className)} data-syn-theme={theme} />;
  },
);

export type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  variant?: "primary" | "outline" | "ghost" | "danger";
  size?: "small";
};
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button({ variant, size, className, type = "button", ...props }, ref) {
    return (
      <button {...props} ref={ref} type={type}
        className={classes("syn-button", variant && "syn-button--" + variant,
          size && "syn-button--" + size, className)} />
    );
  },
);

export type CardProps = ComponentPropsWithoutRef<"article"> & {
  elevated?: boolean;
};
export const Card = forwardRef<HTMLElement, CardProps>(
  function Card({ elevated, className, ...props }, ref) {
    return <article {...props} ref={ref}
      className={classes("syn-panel", elevated && "syn-panel--raised", className)} />;
  },
);

export type BadgeProps = ComponentPropsWithoutRef<"span"> & {
  accent?: boolean;
};
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  function Badge({ accent, className, ...props }, ref) {
    return <span {...props} ref={ref}
      className={classes("syn-badge", accent && "syn-badge--accent", className)} />;
  },
);

export type InputProps = ComponentPropsWithoutRef<"input">;
export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input({ className, ...props }, ref) {
    return <input {...props} ref={ref} className={classes("syn-input", className)} />;
  },
);

export type SelectProps = ComponentPropsWithoutRef<"select">;
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ className, ...props }, ref) {
    return <select {...props} ref={ref} className={classes("syn-select", className)} />;
  },
);

export type TextareaProps = ComponentPropsWithoutRef<"textarea">;
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ className, ...props }, ref) {
    return <textarea {...props} ref={ref} className={classes("syn-textarea", className)} />;
  },
);

// Optional wrappers. Import syntyr.motion.css for MotionButton and
// syntyr.recipes.css for BentoGrid/ImageBentoCard when using them.
export type MotionButtonProps = ButtonProps & {
  motion?: "shimmer" | "ripple" | "gradient-border" | "arrow";
  busy?: boolean;
};
export const MotionButton = forwardRef<HTMLButtonElement, MotionButtonProps>(
  function MotionButton({ motion, busy = false, children, disabled, className, ...props }, ref) {
    return <Button {...props} ref={ref} disabled={busy || disabled}
      aria-busy={busy ? true : props["aria-busy"]}
      className={classes(motion && "syn-button--" + motion, className)}>
      {busy && <span className="syn-loader syn-loader--ring" aria-hidden="true"
        style={{"--syn-loader-size": "1em"} as CSSProperties} />}
      {children}
      {motion === "arrow" && <span aria-hidden="true">→</span>}
    </Button>;
  },
);

export const BentoGrid = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<"div">>(
  function BentoGrid({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={classes("syn-bento-grid", className)} />;
  },
);

export type ImageBentoCardProps = CardProps & {
  wide?: boolean;
  image: { src: string; alt: string; width: number; height: number };
};
export const ImageBentoCard = forwardRef<HTMLElement, ImageBentoCardProps>(
  function ImageBentoCard({ wide, image, children, style, className, ...props }, ref) {
    return <Card {...props} ref={ref}
      className={classes(wide && "syn-bento-card--wide", className)}
      style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr)",
        "--syn-panel-padding": 0, overflow: "hidden", ...style } as CSSProperties}>
      <img src={image.src} alt={image.alt} width={image.width} height={image.height}
        style={{gridArea:"1/1",width:"100%",height:"100%",minHeight:"12rem",objectFit:"cover"}} />
      <div className="syn-stack" style={{gridArea:"1/1",alignSelf:"end",zIndex:1,
        padding:"1rem",background:"var(--syn-surface)",color:"var(--syn-text)"}}>
        {children}
      </div>
    </Card>;
  },
);
