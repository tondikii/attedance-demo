/**
 * Home screen (2B.3 redesign). The single most important screen: today's
 * attendance status + one primary action (Clock In / Clock Out). Clean
 * hierarchy: greeting → status card → action → schedule info → offline queue.
 */

import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen, Card, Button, StatusBadge, Hint, SectionHeader } from "../components/ui";
import { FadeInView } from "../components/animated";
import { ClockFlowModal } from "../components/ClockFlowModal";
import { colors, font, iconSizes, radius, spacing } from "../theme";
import { mockCompany, mockToday, mockEmployee, mockOfflineQueue, type TodayStatus } from "../mock/data";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [today, setToday] = useState<TodayStatus>(mockToday);
  const [flow, setFlow] = useState<"clock_in" | "clock_out" | null>(null);

  const canClockIn = !today.clockedIn;
  const canClockOut = today.clockedIn && !today.clockedOut;
  const hasQueue = mockOfflineQueue.length > 0;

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
        contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xxl + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting */}
        <FadeInView delay={0}>
          <View style={styles.greeting}>
            <View>
              <Text style={styles.greetingTitle}>Halo, {mockEmployee.name.split(" ")[0]}</Text>
              <Text style={styles.greetingSub}>
                {mockCompany.name} · {mockCompany.scheduleIn}–{mockCompany.scheduleOut}
              </Text>
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{mockEmployee.name.charAt(0)}</Text>
            </View>
          </View>
        </FadeInView>

        {/* Trial banner (F-13) */}
        {mockCompany.trialActive && (
          <FadeInView delay={60}>
            <View style={styles.trialBanner}>
              <Ionicons name="sparkles" size={iconSizes.md} color={colors.primaryDark} />
              <Text style={styles.trialText}>Masa trial aktif — {mockCompany.name}</Text>
            </View>
          </FadeInView>
        )}

        {/* Today status card */}
        <FadeInView delay={120}>
          <Card style={styles.statusCard}>
            <Text style={styles.cardLabel}>Status Hari Ini</Text>
            {today.status ? (
              <View style={{ marginTop: spacing.xs }}>
                <StatusBadge status={today.status} />
              </View>
            ) : (
              <Text style={styles.noStatus}>Belum absen</Text>
            )}

            <View style={styles.clockRow}>
              <View style={styles.clockBox}>
                <Ionicons name="log-in-outline" size={iconSizes.md} color={colors.primary} />
                <Text style={styles.clockValue}>{today.clockInTime ?? "—"}</Text>
                <Text style={styles.clockLabel}>Masuk</Text>
              </View>
              <View style={styles.clockDivider} />
              <View style={styles.clockBox}>
                <Ionicons name="log-out-outline" size={iconSizes.md} color={colors.primary} />
                <Text style={styles.clockValue}>{today.clockedOut ? "17:00" : "—"}</Text>
                <Text style={styles.clockLabel}>Pulang</Text>
              </View>
            </View>

            <Hint>
              Radius kantor {mockCompany.radiusM} m · Toleransi {mockCompany.graceMinutes} menit
            </Hint>
          </Card>
        </FadeInView>

        {/* Primary action */}
        <FadeInView delay={180}>
          <View style={{ marginTop: spacing.md }}>
            {canClockIn ? (
              <Button title="Clock In — Absen Masuk" icon="camera-outline" onPress={() => setFlow("clock_in")} />
            ) : canClockOut ? (
              <Button title="Clock Out — Absen Pulang" icon="log-out-outline" variant="secondary" onPress={() => setFlow("clock_out")} />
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
                <Text style={styles.queueBody}>Clock-in gagal saat offline — akan dikirim otomatis saat koneksi pulih.</Text>
              </View>
            </View>
          </FadeInView>
        )}

        {/* Schedule & rules info */}
        <FadeInView delay={300}>
          <SectionHeader title="Jadwal & Aturan" />
          <Card>
            <InfoRow icon="time-outline" label="Jam kerja" value={`${mockCompany.scheduleIn} – ${mockCompany.scheduleOut}`} />
            <InfoRow icon="hourglass-outline" label="Toleransi keterlambatan" value={`${mockCompany.graceMinutes} menit`} />
            <InfoRow icon="navigate-outline" label="Radius kantor" value={`${mockCompany.radiusM} m`} />
            <InfoRow icon="location-outline" label="Alamat" value={mockCompany.address} />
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

function InfoRow({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={iconSizes.sm} color={colors.mutedForeground} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  greeting: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  greetingTitle: {
    fontSize: font.sizes.xl,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
    letterSpacing: -0.4,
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
  },
  avatarText: {
    color: colors.onPrimary,
    fontSize: 18,
    fontWeight: font.weights.extrabold,
  },
  trialBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    padding: spacing.sm + 2,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  trialText: {
    fontSize: font.sizes.sm,
    fontWeight: font.weights.semibold,
    color: colors.primaryDark,
    flex: 1,
  },
  statusCard: {
    alignItems: "center",
    padding: spacing.lg,
  },
  cardLabel: {
    fontSize: font.sizes.sm,
    fontWeight: font.weights.bold,
    color: colors.mutedForeground,
  },
  noStatus: {
    fontSize: font.sizes.md,
    color: colors.mutedForeground,
    marginTop: spacing.xs,
  },
  clockRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: spacing.md,
    width: "100%",
  },
  clockBox: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  clockDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
  },
  clockValue: {
    fontSize: 24,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
    marginTop: 2,
  },
  clockLabel: {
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
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.sm + 2,
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoLabel: {
    flex: 1,
    fontSize: font.sizes.md,
    color: colors.mutedForeground,
  },
  infoValue: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.semibold,
    color: colors.foreground,
    maxWidth: "60%",
  },
});
