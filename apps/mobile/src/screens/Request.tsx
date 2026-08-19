/**
 * Request hub (Ajukan tab). Single intuitive place for all submissions:
 * Izin/Sakit and Koreksi. Shows recent submissions with status, and quick
 * actions to create new ones. Replaces the scattered LeaveForm/CorrectionForm
 * entry points from the old Home quick-links grid.
 */

import { useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen, Card, Button, StatusBadge, SegmentedControl, EmptyState } from "../components/ui";
import { FadeInView } from "../components/animated";
import { colors, font, iconSizes, radius, spacing } from "../theme";
import { mockLeaves, mockCorrections, type MobileLeave, type MobileCorrection } from "../mock/data";
import { formatDate } from "../lib/date";
import { LeaveType } from "@attedance/shared";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { MainTabParamList } from "../navigation/types";

type Props = BottomTabScreenProps<MainTabParamList, "RequestTab">;
type Tab = "leave" | "correction";

export default function RequestScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>("leave");

  const leaves = mockLeaves;
  const corrections = mockCorrections;

  // Normalize to a discriminated union so FlatList types stay happy.
  const items: ({ kind: "leave"; data: MobileLeave } | { kind: "correction"; data: MobileCorrection })[] =
    tab === "leave"
      ? leaves.map((data): { kind: "leave"; data: MobileLeave } => ({ kind: "leave", data }))
      : corrections.map((data): { kind: "correction"; data: MobileCorrection } => ({ kind: "correction", data }));

  function openLeaveForm(): void {
    navigation.getParent()?.navigate("LeaveForm");
  }

  function openCorrectionForm(): void {
    navigation.getParent()?.navigate("CorrectionForm");
  }

  return (
    <Screen>
      <FlatList
        data={items}
        keyExtractor={(item) => item.data.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xxl + insets.bottom }}
        ListHeaderComponent={
          <View>
            <Text style={styles.pageTitle}>Ajukan</Text>
            <Text style={styles.pageSub}>Izin, sakit, atau koreksi kehadiran</Text>

            <View style={styles.actionGrid}>
              <PressableCard
                icon="calendar-outline"
                title="Izin / Sakit"
                subtitle="Ajukan izin atau sakit"
                onPress={openLeaveForm}
              />
              <PressableCard
                icon="create-outline"
                title="Koreksi"
                subtitle="Perbaiki catatan kehadiran"
                onPress={openCorrectionForm}
              />
            </View>

            <View style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
              <SegmentedControl<Tab>
                options={[
                  { value: "leave", label: "Izin & Sakit" },
                  { value: "correction", label: "Koreksi" },
                ]}
                value={tab}
                onChange={setTab}
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={tab === "leave" ? "calendar-outline" : "create-outline"}
            title={tab === "leave" ? "Belum ada pengajuan izin" : "Belum ada pengajuan koreksi"}
            body={tab === "leave" ? "Ajukan izin atau sakit melalui tombol di atas." : "Ajukan koreksi kehadiran melalui tombol di atas."}
          />
        }
        renderItem={({ item, index }) => (
          <FadeInView delay={Math.min(index * 40, 240)}>
            {item.kind === "leave" ? (
              <LeaveRow item={item.data} />
            ) : (
              <CorrectionRow item={item.data} />
            )}
          </FadeInView>
        )}
      />
    </Screen>
  );
}

function PressableCard({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Card style={styles.actionCard}>
      <View style={styles.actionIcon}>
        <Ionicons name={icon} size={24} color={colors.primary} />
      </View>
      <Text style={styles.actionTitle}>{title}</Text>
      <Text style={styles.actionSub}>{subtitle}</Text>
      <View style={{ marginTop: spacing.sm }}>
        <Button title="Buat" variant="secondary" onPress={onPress} />
      </View>
    </Card>
  );
}

function LeaveRow({ item }: { item: MobileLeave }) {
  return (
    <Card style={styles.row}>
      <View style={styles.rowIcon}>
        <Ionicons
          name={item.type === LeaveType.Sick ? "medkit" : "calendar"}
          size={iconSizes.md}
          color={item.type === LeaveType.Sick ? colors.sickFg : colors.leaveFg}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>
          {item.type === LeaveType.Sick ? "Sakit" : "Izin"} · {formatDate(new Date(item.startDate))}
          {item.endDate !== item.startDate ? ` → ${formatDate(new Date(item.endDate))}` : ""}
        </Text>
        <Text style={styles.rowMeta} numberOfLines={2}>{item.reason}</Text>
        {item.approverNote ? <Text style={styles.rowNote}>Catatan admin: {item.approverNote}</Text> : null}
      </View>
      <StatusBadge status={item.status} />
    </Card>
  );
}

function CorrectionRow({ item }: { item: MobileCorrection }) {
  const kindLabels: Record<string, string> = {
    forgot_in: "Lupa clock-in",
    forgot_out: "Lupa clock-out",
    gps_fail: "GPS gagal",
    wrong_time: "Salah jam",
    other: "Lainnya",
  };
  return (
    <Card style={styles.row}>
      <View style={styles.rowIcon}>
        <Ionicons name="create-outline" size={iconSizes.md} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>
          {formatDate(new Date(item.date))} · {kindLabels[item.kind] ?? item.kind}
        </Text>
        <Text style={styles.rowMeta} numberOfLines={2}>{item.reason}</Text>
        {item.approverNote ? <Text style={styles.rowNote}>Catatan admin: {item.approverNote}</Text> : null}
      </View>
      <StatusBadge status={item.status} />
    </Card>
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
  actionGrid: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  actionCard: {
    flex: 1,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  actionTitle: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.bold,
    color: colors.foreground,
  },
  actionSub: {
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.bold,
    color: colors.foreground,
  },
  rowMeta: {
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
    marginTop: 2,
    lineHeight: 17,
  },
  rowNote: {
    fontSize: font.sizes.sm,
    color: colors.warningFg,
    marginTop: 2,
  },
});
