/**
 * Home screen (2B.3 — polish v2). The single most important screen: today's
 * attendance status + one primary action (Absen Masuk / Absen Pulang).
 * Minimal vertical rhythm: greeting → status card → primary action →
 * compact schedule strip → offline queue (when present).
 */

import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen, Card, Button, StatusBadge } from "../components/ui";
import { FadeInView } from "../components/animated";
import { ClockFlowModal } from "../components/ClockFlowModal";
import { colors, font, iconSizes, radius, spacing } from "../theme";
import { mockCompany, mockEmployee, mockOfflineQueue, mockToday, type TodayStatus } from "../mock/data";
import { formatDateLong } from "../lib/date";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [today, setToday] = useState<TodayStatus>(mockToday);
  const [flow, setFlow] = useState<"clock_in" | "clock_out" | null>(null);

  const canClockIn = !today.clockedIn;
  const canClockOut = today.clockedIn && !today.clockedOut;
  const hasQueue = mockOfflineQueue.length > 0;
  const firstName = mockEmployee.name.split(" ")[0];

  function onFlowSuccess(): void {
    if (flow === "clock_in") {
      setToday({ ...today, clockedIn: true, clockInTime: "09:00", status: mockToday.status });
    } else if (flow === "clock_out") {
      setToday({ ...today, clockedOut: true });
    }
  }

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + spacing.md, paddingHorizontal: spacing.md, paddingBottom: spacing.xxl + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting */}
        <FadeInView delay={0}>
          <View style={styles.greeting}>
            <View style={{ flex: 1 }}>
              <Text style={styles.greetingTitle}>Halo, {firstName}</Text>
              <Text style={styles.greetingSub}>
                {formatDateLong(new Date())} · {mockCompany.name}
              </Text>
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{mockEmployee.name.charAt(0)}</Text>
            </View>
          </View>
        </FadeInView>

        {/* Trial pill (F-13) — subtle, non-intrusive */}
        {mockCompany.trialActive && (
          <FadeInView delay={60}>
            <View style={styles.trialPill}>
              <Ionicons name="sparkles" size={14} color={colors.primaryDark} />
              <Text style={styles.trialText}>Masa coba gratis 14 hari aktif</Text>
            </View>
          </FadeInView>
        )}

        {/* Today status card */}
        <FadeInView delay={120}>
          <Card style={styles.statusCard}>
            <View style={styles.statusTop}>
              <Text style={styles.cardLabel}>Status Hari Ini</Text>
              {today.status ? (
                <StatusBadge status={today.status} />
              ) : (
                <View style={styles.noStatusWrap}>
                  <Ionicons name="time-outline" size={14} color={colors.mutedForeground} />
                  <Text style={styles.noStatus}>Belum absen</Text>
                </View>
              )}
            </View>

            <View style={styles.clockRow}>
              <View style={styles.clockBox}>
                <View style={styles.clockIcon}>
                  <Ionicons name="log-in-outline" size={iconSizes.md} color={colors.primary} />
                </View>
                <Text style={styles.clockValue}>{today.clockInTime ?? "—:—"}</Text>
                <Text style={styles.clockLabel}>Masuk</Text>
              </View>
              <View style={styles.clockDivider} />
              <View style={styles.clockBox}>
                <View style={styles.clockIcon}>
                  <Ionicons name="log-out-outline" size={iconSizes.md} color={colors.primary} />
                </View>
                <Text style={styles.clockValue}>{today.clockedOut ? "17:00" : "—:—"}</Text>
                <Text style={styles.clockLabel}>Pulang</Text>
              </View>
            </View>

            <View style={styles.statusHint}>
              <Ionicons name="navigate-outline" size={12} color={colors.mutedForeground} />
              <Text style={styles.statusHintText}>
                Radius kantor {mockCompany.radiusM} m · Toleransi {mockCompany.graceMinutes} menit
              </Text>
            </View>
          </Card>
        </FadeInView>

        {/* Primary action */}
        <FadeInView delay={180}>
          <View style={{ marginTop: spacing.md }}>
            {canClockIn ? (
              <Button title="Absen Masuk" icon="camera-outline" onPress={() => setFlow("clock_in")} />
            ) : canClockOut ? (
              <Button title="Absen Pulang" icon="log-out-outline" variant="secondary" onPress={() => setFlow("clock_out")} />
            ) : (
              <Button title="Absensi hari ini selesai" icon="checkmark-circle-outline" variant="secondary" disabled onPress={() => {}} />
            )}
          </View>
        </FadeInView>

        {/* Offline queue (2B.9 mock) */}
        {hasQueue && (
          <FadeInView delay={240}>
            <View style={styles.queueCard}>
              <Ionicons name="cloud-offline-outline" size={iconSizes.md} color={colors.warningFg} />
              <View style={{ flex: 1 }}>
                <Text style={styles.queueTitle}>{mockOfflineQueue.length} aksi tertunda</Text>
                <Text style={styles.queueBody}>Absen yang gagal karena offline akan dikirim otomatis saat koneksi pulih.</Text>
              </View>
            </View>
          </FadeInView>
        )}

        {/* Compact schedule strip */}
        <FadeInView delay={300}>
          <Card style={styles.scheduleCard}>
            <View style={styles.scheduleMain}>
              <View style={styles.scheduleIcon}>
                <Ionicons name="time-outline" size={iconSizes.md} color={colors.primary} />
              </View>
              <View>
                <Text style={styles.scheduleLabel}>Jam kerja</Text>
                <Text style={styles.scheduleValue}>
                  {mockCompany.scheduleIn}–{mockCompany.scheduleOut}
                </Text>
              </View>
            </View>
            <View style={styles.scheduleChips}>
              <View style={styles.chip}>
                <Ionicons name="hourglass-outline" size={12} color={colors.mutedForeground} />
                <Text style={styles.chipText}>Tol. {mockCompany.graceMinutes} mnt</Text>
              </View>
              <View style={styles.chip}>
                <Ionicons name="navigate-outline" size={12} color={colors.mutedForeground} />
                <Text style={styles.chipText}>{mockCompany.radiusM} m</Text>
              </View>
            </View>
          </Card>
        </FadeInView>
      </ScrollView>

      <ClockFlowModal
        visible={flow !== null}
        kind={flow ?? "clock_in"}
        onClose={() => setFlow(null)}
        onSuccess={onFlowSuccess}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  greeting: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  greetingTitle: {
    fontSize: font.sizes.xxl,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
    letterSpacing: -0.5,
  },
  greetingSub: {
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: spacing.md,
  },
  avatarText: {
    color: colors.onPrimary,
    fontSize: 16,
    fontWeight: font.weights.extrabold,
  },
  trialPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 6,
    marginBottom: spacing.md,
  },
  trialText: {
    fontSize: font.sizes.sm,
    fontWeight: font.weights.semibold,
    color: colors.primaryDark,
  },
  statusCard: {
    padding: spacing.lg,
  },
  statusTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  cardLabel: {
    fontSize: font.sizes.sm,
    fontWeight: font.weights.bold,
    color: colors.mutedForeground,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  noStatusWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.muted,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  noStatus: {
    fontSize: font.sizes.sm,
    fontWeight: font.weights.bold,
    color: colors.mutedForeground,
  },
  clockRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  clockBox: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  clockIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  clockDivider: {
    width: 1,
    height: 48,
    backgroundColor: colors.border,
  },
  clockValue: {
    fontSize: font.sizes.display,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
    letterSpacing: -0.5,
  },
  clockLabel: {
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
  },
  statusHint: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingTop: spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  statusHintText: {
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
  },
  queueCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.warningBg,
    borderWidth: 1,
    borderColor: colors.warningBorder,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  queueTitle: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.bold,
    color: colors.warningFg,
  },
  queueBody: {
    fontSize: font.sizes.sm,
    color: colors.warningFg,
    marginTop: 2,
    lineHeight: 17,
  },
  scheduleCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingVertical: spacing.md - 2,
  },
  scheduleMain: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  scheduleIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  scheduleLabel: {
    fontSize: font.sizes.xs,
    color: colors.mutedForeground,
  },
  scheduleValue: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.bold,
    color: colors.foreground,
  },
  scheduleChips: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.muted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  chipText: {
    fontSize: font.sizes.xs,
    fontWeight: font.weights.semibold,
    color: colors.mutedForeground,
  },
});