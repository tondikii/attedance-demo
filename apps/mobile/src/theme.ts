/**
 * Design tokens for the mobile app.
 * Mirrors design-system/attedance/MASTER.md (monokrom teal) so the mobile
 * experience matches the web dashboard (2B.1). Flat design, no accent color.
 */

export const colors = {
  primary: "#0D9488",
  onPrimary: "#FFFFFF",
  primaryDark: "#0F766E",
  primarySoft: "#CCFBF1",
  secondary: "#14B8A6",
  background: "#F0FDFA",
  surface: "#FFFFFF",
  foreground: "#134E4A",
  muted: "#E8F1F4",
  mutedForeground: "#475569",
  border: "#99F6E4",
  destructive: "#DC2626",
  onDestructive: "#FFFFFF",
  ring: "#0D9488",

  // Status tones — sync with web Badge.tsx
  onTimeBg: "#D1FAE5",
  onTimeFg: "#065F46",
  lateBg: "#FFEDD5",
  lateFg: "#9A3412",
  alphaBg: "#FEE2E2",
  alphaFg: "#991B1B",
  leaveBg: "#DBEAFE",
  leaveFg: "#1E40AF",
  sickBg: "#EDE9FE",
  sickFg: "#5B21B6",
  correctedBg: "#0F766E",
  correctedFg: "#FFFFFF",
  pendingBg: "#FEF3C7",
  pendingFg: "#92400E",
  activeBg: "#D1FAE5",
  activeFg: "#065F46",
  inactiveBg: "#E2E8F0",
  inactiveFg: "#334155",
  approvedBg: "#D1FAE5",
  approvedFg: "#065F46",
  rejectedBg: "#FEE2E2",
  rejectedFg: "#991B1B",

  // Semantic
  warningBg: "#FFFBEB",
  warningFg: "#92400E",
  warningBorder: "#FDE68A",
  infoBg: "#F0FDFA",
  infoFg: "#0F766E",
  overlay: "rgba(15, 23, 42, 0.45)",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const font = {
  sizes: {
    xs: 11,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 20,
    display: 20,
  },
  weights: {
    regular: "400" as const,
    medium: "500" as const,
    semibold: "600" as const,
    bold: "700" as const,
    extrabold: "800" as const,
  },
} as const;

export const shadow = {
  sm: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  /** Cards & list rows — gentle lift so surfaces feel raised, not flat. */
  card: {
    shadowColor: "#134E4A",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  /** Raised action buttons. Pressed state drops elevation to 1. */
  button: {
    shadowColor: "#0F766E",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 4,
    elevation: 4,
  },
  /** Bottom tab bar — shadow cast upward. */
  tabBar: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 12,
  },
  /** Modals / bottom sheets — strong lift above scrim. */
  modal: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 24,
  },
} as const;

export const iconSizes = {
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
} as const;

/** Minimum touch target (Android 48dp). */
export const touchTarget = 48 as const;
