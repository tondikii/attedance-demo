/**
 * Root navigation ref — lets non-screen modules (and tab screens) drive the
 * root Stack navigator directly, e.g. resetting to Login after logout.
 */

import { createNavigationContainerRef } from "@react-navigation/native";
import type { RootStackParamList } from "./types";

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

/** Reset the whole root stack back to the Login screen (used after logout). */
export function resetToLogin(): void {
  if (navigationRef.isReady()) {
    navigationRef.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  }
}
