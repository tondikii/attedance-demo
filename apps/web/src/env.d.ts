/**
 * Module declarations for packages without bundled types.
 */

declare module "@motionone/solid" {
  import type { JSX } from "solid-js";
  export const motion: {
    div: (props: Record<string, unknown> & JSX.HTMLAttributes<HTMLDivElement>) => JSX.Element;
    [key: string]: unknown;
  };
}
