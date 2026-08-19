/**
 * Motion wrappers for the web dashboard (Fase 2A polish).
 * Uses @motionone/solid — lightweight, GPU-friendly animations.
 * All animations respect prefers-reduced-motion via MotionOne's
 * reducedMotion option.
 */

import { motion } from "@motionone/solid";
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
    <motion.div
      class={props.class}
      style={props.style}
      initial={{ opacity: 0, y: props.y ?? 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay: props.delay ?? 0, easing: "ease-out" }}
      reducedMotion="user"
    >
      {props.children}
    </motion.div>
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
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.26,
            delay: (props.baseDelay ?? 0) + index * (props.step ?? 0.05),
            easing: "ease-out",
          }}
          reducedMotion="user"
        >
          {child}
        </motion.div>
      ))}
    </>
  );
}

/** Pop-in for modals/dialogs (scale + fade). */
export function PopIn(props: FadeInProps) {
  return (
    <motion.div
      class={props.class}
      style={props.style}
      initial={{ opacity: 0, scale: 0.96, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.22, easing: "ease-out" }}
      reducedMotion="user"
    >
      {props.children}
    </motion.div>
  );
}
