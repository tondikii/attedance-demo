/**
 * History screen (2B.5 — polish). Employee's own attendance history with
 * status filter (sync with web badge labels), month summary header, and
 * tappable rows that open the full record detail.
 */

import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen, Card, StatusBadge, EmptyState, SegmentedControl } from "../components/ui";
import { FadeInView } from "../components/animated";
import { colors, font, iconSizes, radius, spacing } from "../theme";
import { mockHistory, type MobileAttendance } from "../mock/data";
import { formatDateLong, formatDateMedium } from "../lib/date";
import { AttendanceStatus } from "@attedance/shared";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { MainTabParamList } from "../navigation/types";

type Props = BottomTabScreenProps<MainTabParamList, "HistoryTab">;
type Filter = "all" | string;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: AttendanceStatus.OnTime, label: "Tepat Waktu" },
  { value: AttendanceStatus.Late, label: "Terlambat" },
  { value: AttendanceStatus.Alpha, label: "Alpha" },
  { value: AttendanceStatus.Corrected, label: "Dikoreksi" },
];

export default function HistoryScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter>("all");

  const rows = useMemo(
    () => mockHistory.filter((att) => (filter === "all" ? true : att.status === filter)),
    [filter],
  );

  const summary = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const att of mockHistory) {
      counts[att.status] = (counts[att.status] ?? 0) + 1;
    }
    return counts;
  }, []);

  function openDetail(item: MobileAttendance): void {
    navigation.getParent()?.navigate("HistoryDetail", { date: item.date });
  }

  return (
    <Screen>
      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + spacing.md, paddingHorizontal: spacing.md, paddingBottom: spacing.xxl + insets.bottom }}
        ListHeaderComponent={
          <View>
            <Text style={styles.pageTitle}>Riwayat Kehadiran</Text>
            <Text style={styles.pageSub}>Ringkasan bulan ini</Text>

            <Card style={styles.summaryCard}>
              <SummaryItem label="Tepat" value={summary[AttendanceStatus.OnTime] ?? 0} icon="checkmark-circle" color={colors.onTimeFg} />
              <SummaryItem label="Terlambat" value={summary[AttendanceStatus.Late] ?? 0} icon="time" color={colors.lateFg} />
              <SummaryItem label="Alpha" value={summary[AttendanceStatus.Alpha] ?? 0} icon="close-circle" color={colors.alphaFg} />
              <SummaryItem label="Izin/Sakit" value={(summary[AttendanceStatus.Leave] ?? 0) + (summary[AttendanceStatus.Sick] ?? 0)} icon="calendar" color={colors.leaveFg} />
            </Card>

            <View style={{ marginTop: spacing.md, marginBottom: spacing.md }}>
              <SegmentedControl options={FILTERS} value={filter} onChange={setFilter} />
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={{ marginTop: spacing.lg }}>
            <EmptyState icon="time-outline" title="Tidak ada riwayat" body="Tidak ada kehadiran dengan filter ini. Coba filter lain." />
          </View>
        }
        renderItem={({ item, index }: { item: MobileAttendance; index: number }) => (
          <FadeInView delay={Math.min(index * 40, 320)}>
            <Pressable
              onPress={() => openDetail(item)}
              accessibilityRole="button"
              accessibilityLabel={`Detail kehadiran ${formatDateMedium(item.date)}`}
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            >
              <Card style={styles.row}>
                <View style={[styles.thumb, item.status === AttendanceStatus.Alpha && { backgroundColor: colors.alphaBg }]}>
                  {item.status === AttendanceStatus.Alpha ? (
                    <Ionicons name="close" size={18} color={colors.alphaFg} />
                  ) : (
                    <Ionicons name="person-circle" size={32} color={colors.primary} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.date}>{formatDateLong(item.date)}</Text>
                  <Text style={styles.meta}>
                    Masuk {item.clockIn ?? "—"} · Pulang {item.clockOut ?? "—"}
                  </Text>
                  {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
                </View>
                <View style={{ alignItems: "flex-end", gap: spacing.xs }}>
                  <StatusBadge status={item.status} />
                  <Ionicons name="chevron-forward" size={iconSizes.sm} color={colors.mutedForeground} />
                </View>
              </Card>
            </Pressable>
          </FadeInView>
        )}
      />
    </Screen>
  );
}

function SummaryItem({ label, value, icon, color }: { label: string; value: number; icon: keyof typeof Ionicons.glyphMap; color: string }) {
  return (
    <View style={styles.summaryItem}>
      <Ionicons name={icon} size={iconSizes.sm} color={color} />
      <Text style={[styles.summaryValue, { color }]}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pageTitle: {
    fontSize: font.sizes.xxl,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
    letterSpacing: -0.5,
  },
  pageSub: {
    fontSize: font.sizes.md,
    color: colors.mutedForeground,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  summaryCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.md + 2,
  },
  summaryItem: {
    alignItems: "center",
    gap: 2,
  },
  summaryValue: {
    fontSize: font.sizes.xl,
    fontWeight: font.weights.extrabold,
  },
  summaryLabel: {
    fontSize: font.sizes.xs,
    color: colors.mutedForeground,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  thumb: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  date: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.bold,
    color: colors.foreground,
  },
  meta: {
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  note: {
    fontSize: font.sizes.sm,
    color: colors.lateFg,
    marginTop: 2,
  },
});