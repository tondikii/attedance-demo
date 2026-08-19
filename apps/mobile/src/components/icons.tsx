/**
 * Icon system for the mobile app.
 * Uses Ionicons from @expo/vector-icons (consistent stroke/line style).
 * NEVER use emojis as structural icons (MASTER.md anti-pattern).
 */

import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";

export type IconName = ComponentProps<typeof Ionicons>["name"];

export {
  // Re-export for convenience — callers use <Icon name="..." />
  Ionicons,
};
