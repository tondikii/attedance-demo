/**
 * Custom date picker (no native controls — AGENTS.md / MASTER.md).
 * Opens a bottom-sheet style calendar: month grid, prev/next month,
 * today marker, min/max constraints. Returns YYYY-MM-DD.
 */

import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, font, radius, shadow, spacing, touchTarget } from "../theme";
import { formatDate } from "../lib/date";
import { Button } from "./ui";

const DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function parseDate(value: string): Date {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function buildMonthGrid(year: number, month: number): (number | null)[] {
  const firstDay = new Date(year, month, 1).getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function DatePickerField({
  value,
  onChange,
  label,
  minDate,
  maxDate,
  error,
}: {
  value: string;
  onChange: (v: string) => void;
  label?: string;
  minDate?: string;
  maxDate?: string;
  error?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => parseDate(value));

  const todayStr = formatDate(new Date());
  const viewYear = viewDate.getFullYear();
  const viewMonth = viewDate.getMonth();
  const grid = buildMonthGrid(viewYear, viewMonth);

  function selectDay(day: number): void {
    const picked = formatDate(new Date(viewYear, viewMonth, day));
    if (minDate && picked < minDate) return;
    if (maxDate && picked > maxDate) return;
    onChange(picked);
    setOpen(false);
  }

  function shiftMonth(delta: number): void {
    setViewDate(new Date(viewYear, viewMonth + delta, 1));
  }

  const display = value ? `${parseDate(value).getDate()} ${MONTH_NAMES[parseDate(value).getMonth()]} ${parseDate(value).getFullYear()}` : "Pilih tanggal";

  return (
    <View style={{ marginBottom: spacing.md }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={label ? `${label}: ${display}` : `Pilih tanggal: ${display}`}
        style={({ pressed }) => [styles.field, { opacity: pressed ? 0.7 : 1 }]}
      >
        <Ionicons name="calendar-outline" size={20} color={colors.mutedForeground} style={{ marginRight: spacing.sm }} />
        <Text style={[styles.value, !value && { color: colors.mutedForeground }]}>{display}</Text>
        <Ionicons name="chevron-down" size={16} color={colors.mutedForeground} />
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} accessibilityRole="button" accessibilityLabel="Tutup">
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Pilih Tanggal</Text>
              <Pressable onPress={() => setOpen(false)} hitSlop={12} accessibilityRole="button" accessibilityLabel="Tutup kalender">
                <Ionicons name="close" size={22} color={colors.mutedForeground} />
              </Pressable>
            </View>

            <View style={styles.monthNav}>
              <Pressable onPress={() => shiftMonth(-1)} style={styles.navBtn} accessibilityRole="button" accessibilityLabel="Bulan sebelumnya">
                <Ionicons name="chevron-back" size={20} color={colors.primary} />
              </Pressable>
              <Text style={styles.monthTitle}>
                {MONTH_NAMES[viewMonth]} {viewYear}
              </Text>
              <Pressable onPress={() => shiftMonth(1)} style={styles.navBtn} accessibilityRole="button" accessibilityLabel="Bulan berikutnya">
                <Ionicons name="chevron-forward" size={20} color={colors.primary} />
              </Pressable>
            </View>

            <View style={styles.weekRow}>
              {DAY_NAMES.map((d) => (
                <Text key={d} style={styles.weekDay}>{d}</Text>
              ))}
            </View>

            <View style={styles.grid}>
              {grid.map((day, index) => {
                if (day === null) return <View key={`blank-${index}`} style={styles.dayCell} />;
                const picked = formatDate(new Date(viewYear, viewMonth, day));
                const isToday = picked === todayStr;
                const isSelected = picked === value;
                const isDisabled = Boolean((minDate && picked < minDate) || (maxDate && picked > maxDate));
                return (
                  <Pressable
                    key={picked}
                    onPress={() => selectDay(day)}
                    disabled={isDisabled}
                    accessibilityRole="button"
                    accessibilityLabel={picked}
                    accessibilityState={{ selected: isSelected, disabled: isDisabled }}
                    style={[
                      styles.dayCell,
                      isSelected && styles.daySelected,
                      isDisabled && { opacity: 0.3 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        isToday && { color: colors.primary, fontWeight: font.weights.bold },
                        isSelected && { color: colors.onPrimary, fontWeight: font.weights.bold },
                      ]}
                    >
                      {day}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={{ marginTop: spacing.md }}>
              <Button title="Selesai" variant="secondary" onPress={() => setOpen(false)} />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.semibold,
    color: colors.foreground,
    marginBottom: spacing.xs + 2,
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    minHeight: touchTarget,
    paddingHorizontal: spacing.md,
  },
  value: {
    flex: 1,
    fontSize: font.sizes.lg,
    color: colors.foreground,
  },
  error: {
    fontSize: font.sizes.sm,
    color: colors.destructive,
    marginTop: spacing.xs,
  },
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    paddingBottom: spacing.xl + 16,
    ...shadow.modal,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  sheetTitle: {
    fontSize: font.sizes.lg,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
  },
  monthNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  navBtn: {
    width: touchTarget,
    height: touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  monthTitle: {
    fontSize: font.sizes.lg,
    fontWeight: font.weights.bold,
    color: colors.foreground,
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  weekDay: {
    flex: 1,
    textAlign: "center",
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
    fontWeight: font.weights.semibold,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.sm,
  },
  daySelected: {
    backgroundColor: colors.primary,
  },
  dayText: {
    fontSize: font.sizes.md,
    color: colors.foreground,
  },
});
