/**
 * Professional UI primitives for the mobile app.
 * Flat, monokrom teal, consistent with MASTER.md + web dashboard.
 * All interactive elements use Pressable (pressed feedback), min 48dp touch
 * targets, and accessible labels. No emoji as icons — use `Icon` from ./icons.
 */

import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import type { ReactNode } from "react";
import { colors, font, iconSizes, radius, spacing, shadow, touchTarget } from "../theme";

/* ---------------------------------- Screen --------------------------------- */

export function Screen({ children, style }: { children: ReactNode; style?: ViewStyle | ViewStyle[] }) {
  return <View style={[styles.screen, style]}>{children}</View>;
}

/* ---------------------------------- Card ----------------------------------- */

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle | ViewStyle[] }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/* ---------------------------------- Text ----------------------------------- */

export function Title({ children }: { children: ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Subtitle({ children }: { children: ReactNode }) {
  return <Text style={styles.subtitle}>{children}</Text>;
}

export function Label({ children }: { children: ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}

export function Hint({ children }: { children: ReactNode }) {
  return <Text style={styles.hint}>{children}</Text>;
}

export function ErrorText({ children }: { children: ReactNode }) {
  return <Text style={styles.error}>{children}</Text>;
}

export function SectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action}
    </View>
  );
}

/* --------------------------------- Buttons --------------------------------- */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
}

const BUTTON_BG: Record<ButtonVariant, string> = {
  primary: colors.primary,
  secondary: colors.primarySoft,
  ghost: "transparent",
  danger: colors.destructive,
};

const BUTTON_FG: Record<ButtonVariant, string> = {
  primary: colors.onPrimary,
  secondary: colors.primaryDark,
  ghost: colors.primary,
  danger: colors.onDestructive,
};

/** Primary/secondary/ghost/danger button with pressed feedback + loading. */
export function Button({ title, onPress, variant = "primary", disabled, loading, icon, style }: ButtonProps) {
  const bg = BUTTON_BG[variant];
  const fg = BUTTON_FG[variant];
  return (
    <Pressable
      onPress={disabled || loading ? undefined : onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: variant === "ghost" ? (pressed ? colors.primarySoft : "transparent") : bg,
          borderWidth: variant === "ghost" ? 1 : 0,
          borderColor: colors.primary,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} size="small" />
      ) : (
        <View style={styles.buttonContent}>
          {icon ? <Ionicons name={icon} size={iconSizes.md} color={fg} style={{ marginRight: spacing.sm }} /> : null}
          <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

/** Compact icon button (e.g., header actions). Hit area ≥ 48dp. */
export function IconButton({
  name,
  onPress,
  color = colors.foreground,
  size = iconSizes.lg,
  accessibilityLabel,
}: {
  name: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  color?: string;
  size?: number;
  accessibilityLabel: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      style={({ pressed }) => [styles.iconButton, { opacity: pressed ? 0.6 : 1 }]}
    >
      <Ionicons name={name} size={size} color={color} />
    </Pressable>
  );
}

/* -------------------------------- Text field ------------------------------- */

interface TextFieldProps extends TextInputProps {
  label?: string;
  error?: string | null;
  hint?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightElement?: ReactNode;
}

/** Labeled input with optional icon, error and hint. */
export function TextField({ label, error, hint, leftIcon, rightElement, style, ...inputProps }: TextFieldProps) {
  return (
    <View style={styles.field}>
      {label ? <Label>{label}</Label> : null}
      <View style={[styles.inputWrap, error ? styles.inputWrapError : null]}>
        {leftIcon ? (
          <Ionicons name={leftIcon} size={iconSizes.md} color={error ? colors.destructive : colors.mutedForeground} style={styles.inputIcon} />
        ) : null}
        <TextInput
          placeholderTextColor={colors.mutedForeground}
          style={[styles.input, style]}
          {...inputProps}
        />
        {rightElement}
      </View>
      {error ? <Text style={styles.inputError}>{error}</Text> : hint ? <Text style={styles.inputHint}>{hint}</Text> : null}
    </View>
  );
}

/* ------------------------------ Segmented control -------------------------- */

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.segmentWrap} accessibilityRole="tablist">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [styles.segment, active && styles.segmentActive, { opacity: pressed ? 0.8 : 1 }]}
          >
            <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{opt.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* -------------------------------- List item -------------------------------- */

export function ListItem({
  icon,
  title,
  subtitle,
  right,
  onPress,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onPress?: () => void;
}) {
  const content = (
    <View style={styles.listItem}>
      {icon ? (
        <View style={styles.listIcon}>
          <Ionicons name={icon} size={iconSizes.md} color={colors.primary} />
        </View>
      ) : null}
      <View style={styles.listBody}>
        <Text style={styles.listTitle} numberOfLines={1}>{title}</Text>
        {subtitle ? <Text style={styles.listSubtitle} numberOfLines={2}>{subtitle}</Text> : null}
      </View>
      {right}
      {onPress ? <Ionicons name="chevron-forward" size={iconSizes.sm} color={colors.mutedForeground} /> : null}
    </View>
  );
  if (!onPress) return <View style={styles.listItemWrap}>{content}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.listItemWrap, { opacity: pressed ? 0.7 : 1 }]}>
      {content}
    </Pressable>
  );
}

/* ---------------------------------- Avatar -------------------------------- */

export function Avatar({ name, size = 56 }: { name: string; size?: number }) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.primary,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ color: colors.onPrimary, fontSize: size * 0.42, fontWeight: font.weights.extrabold }}>{initial}</Text>
    </View>
  );
}

/* -------------------------------- Status badge ----------------------------- */

const TONES: Record<string, { bg: string; fg: string; label: string; icon?: keyof typeof Ionicons.glyphMap }> = {
  on_time: { bg: colors.onTimeBg, fg: colors.onTimeFg, label: "Tepat Waktu", icon: "checkmark-circle" },
  late: { bg: colors.lateBg, fg: colors.lateFg, label: "Terlambat", icon: "time" },
  alpha: { bg: colors.alphaBg, fg: colors.alphaFg, label: "Alpha", icon: "close-circle" },
  leave: { bg: colors.leaveBg, fg: colors.leaveFg, label: "Izin", icon: "calendar" },
  sick: { bg: colors.sickBg, fg: colors.sickFg, label: "Sakit", icon: "medkit" },
  corrected: { bg: colors.correctedBg, fg: colors.correctedFg, label: "Dikoreksi", icon: "create" },
  pending: { bg: colors.pendingBg, fg: colors.pendingFg, label: "Menunggu", icon: "hourglass" },
  approved: { bg: colors.approvedBg, fg: colors.approvedFg, label: "Disetujui", icon: "checkmark-circle" },
  rejected: { bg: colors.rejectedBg, fg: colors.rejectedFg, label: "Ditolak", icon: "close-circle" },
  active: { bg: colors.activeBg, fg: colors.activeFg, label: "Aktif", icon: "checkmark-circle" },
  inactive: { bg: colors.inactiveBg, fg: colors.inactiveFg, label: "Nonaktif", icon: "person-remove" },
};

/** Status badge with tone colors — labels sync with web Badge.tsx. */
export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const tone = TONES[status] ?? { bg: colors.inactiveBg, fg: colors.inactiveFg, label: status };
  return (
    <View style={[styles.badge, { backgroundColor: tone.bg }]}>
      {tone.icon ? <Ionicons name={tone.icon} size={12} color={tone.fg} style={{ marginRight: 4 }} /> : null}
      <Text style={[styles.badgeText, { color: tone.fg }]}>{label ?? tone.label}</Text>
    </View>
  );
}

/* -------------------------------- Empty state ------------------------------ */

export function EmptyState({
  icon = "file-tray-outline",
  title,
  body,
  action,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={32} color={colors.mutedForeground} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
      {action}
    </View>
  );
}

/* --------------------------------- Styles ---------------------------------- */

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    ...shadow.sm,
  },
  title: {
    fontSize: font.sizes.xxl,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: font.sizes.md,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  label: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.semibold,
    color: colors.foreground,
    marginBottom: spacing.xs + 2,
  },
  hint: {
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
    lineHeight: 18,
  },
  error: {
    fontSize: font.sizes.md,
    color: colors.destructive,
    marginTop: spacing.xs + 2,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: font.sizes.lg,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
  },
  button: {
    minHeight: touchTarget,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md - 2,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    fontSize: font.sizes.lg,
    fontWeight: font.weights.bold,
  },
  iconButton: {
    width: touchTarget,
    height: touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  field: {
    marginBottom: spacing.md,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    minHeight: touchTarget,
    paddingHorizontal: spacing.md,
  },
  inputWrapError: {
    borderColor: colors.destructive,
  },
  inputIcon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: font.sizes.lg,
    color: colors.foreground,
    paddingVertical: spacing.md - 4,
  },
  inputError: {
    fontSize: font.sizes.sm,
    color: colors.destructive,
    marginTop: spacing.xs,
  },
  inputHint: {
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
    marginTop: spacing.xs,
  },
  segmentWrap: {
    flexDirection: "row",
    backgroundColor: colors.muted,
    borderRadius: radius.sm,
    padding: 3,
    marginBottom: spacing.md,
  },
  segment: {
    flex: 1,
    minHeight: 38,
    borderRadius: radius.sm - 2,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
  },
  segmentActive: {
    backgroundColor: colors.surface,
    ...shadow.sm,
  },
  segmentText: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.semibold,
    color: colors.mutedForeground,
  },
  segmentTextActive: {
    color: colors.primary,
    fontWeight: font.weights.bold,
  },
  listItemWrap: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
    overflow: "hidden",
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    gap: spacing.sm,
  },
  listIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  listBody: {
    flex: 1,
  },
  listTitle: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.bold,
    color: colors.foreground,
  },
  listSubtitle: {
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
    marginTop: 2,
    lineHeight: 17,
  },
  badge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeText: {
    fontSize: font.sizes.sm,
    fontWeight: font.weights.bold,
  },
  empty: {
    alignItems: "center",
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
    backgroundColor: colors.muted,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: font.sizes.lg,
    fontWeight: font.weights.bold,
    color: colors.foreground,
  },
  emptyBody: {
    fontSize: font.sizes.md,
    color: colors.mutedForeground,
    marginTop: 4,
    textAlign: "center",
    lineHeight: 20,
  },
});
