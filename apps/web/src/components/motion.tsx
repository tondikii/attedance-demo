/**
 * Motion wrappers for the web dashboard (Fase 2A polish).
 * Lightweight CSS-transition based — no external animation dependency.
 * All animations respect prefers-reduced-motion via CSS media query.
 */

import type { JSX } from "solid-js";

interface FadeInProps {
  children: JSX.Element;
  delay?: number;
  y?: number;
  class?: string;
  style?: JSX.CSSProperties;
}

/** Fade + slight rise on mount (used for page sections/cards). */
export function FadeIn(props: FadeInProps) {
  return (
    <div
      class={`motion-fade ${props.class ?? ""}`}
      style={{
        "--motion-delay": `${props.delay ?? 0}s`,
        "--motion-y": `${props.y ?? 12}px`,
        ...props.style,
      }}
    >
      {props.children}
    </div>
  );
}

interface StaggerProps {
  children: JSX.Element[];
  baseDelay?: number;
  step?: number;
}

/** Stagger children (list rows / cards) with a shared parent. */
export function Stagger(props: StaggerProps) {
  const children = Array.isArray(props.children) ? props.children : [props.children];
  return (
    <>
      {children.map((child, index) => (
        <div
          class="motion-fade"
          style={{
            "--motion-delay": `${(props.baseDelay ?? 0) + index * (props.step ?? 0.05)}s`,
            "--motion-y": "10px",
          }}
        >
          {child}
        </div>
      ))}
    </>
  );
}

/** Pop-in for modals/dialogs (scale + fade). */
export function PopIn(props: FadeInProps) {
  return (
    <div
      class={`motion-pop ${props.class ?? ""}`}
      style={{
        "--motion-delay": `${props.delay ?? 0}s`,
        ...props.style,
      }}
    >
      {props.children}
    </div>
  );
}
