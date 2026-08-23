/**
 * History detail screen (2B.5 — new). Full record for one attendance day:
 * status, times, work duration, GPS proof, and correction trail. Reached
 * by tapping a row in Riwayat.
 */

import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen, Card, StatusBadge, InlineBanner, Hint } from "../components/ui";
import { colors, font, iconSizes, radius, spacing } from "../theme";
import { mockCompany, mockHistory } from "../mock/data";
import { formatDateLong } from "../lib/date";
import { AttendanceStatus } from "@attedance/shared";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "HistoryDetail">;

export default function HistoryDetailScreen({ route }: Props) {
  const insets = useSafeAreaInsets();
  const record = mockHistory.find((att) => att.date === route.params.date);

  if (!record) {
    return (
      <Screen>
        <View style={{ paddingTop: insets.top + spacing.lg }}>
          <InlineBanner tone="warning" title="Catatan tidak ditemukan" body="Data kehadiran ini sudah tidak tersedia." />
        </View>
      </Screen>
    );
  }

  const workHours = workDuration(record.clockIn, record.clockOut);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xxl + insets.bottom }} showsVerticalScrollIndicator={false}>
        {/* Summary header */}
        <Card style={styles.summaryCard}>
          <View style={styles.dateWrap}>
            <Text style={styles.date}>{formatDateLong(record.date)}</Text>
            <View style={{ marginTop: spacing.sm }}>
              <StatusBadge status={record.status} />
            </View>
          </View>
          <View style={styles.timesRow}>
            <TimeCell label="Masuk" value={record.clockIn ?? "—"} />
            <View style={styles.timesDivider} />
            <TimeCell label="Pulang" value={record.clockOut ?? "—"} />
          </View>
          {workHours ? (
            <View style={styles.durationWrap}>
              <Ionicons name="timer-outline" size={14} color={colors.mutedForeground} />
              <Text style={styles.durationText}>Total jam kerja {workHours}</Text>
            </View>
          ) : null}
        </Card>

        {/* Note for alpha / late */}
        {record.status === AttendanceStatus.Alpha ? (
          <InlineBanner
            tone="danger"
            title="Tidak ada kehadiran"
            body="Tidak ada absen masuk dan tidak ada izin disetujui pada hari ini."
          />
        ) : record.status === AttendanceStatus.Late ? (
          <InlineBanner tone="warning" title="Terlambat" body="Absen masuk dilakukan setelah jam masuk + toleransi." />
        ) : record.status === AttendanceStatus.Corrected ? (
          <InlineBanner tone="info" title="Dikoreksi" body="Catatan ini telah diperbaiki melalui pengajuan koreksi yang disetujui." />
        ) : (
          <InlineBanner tone="success" title="Tepat waktu" body="Absen masuk dilakukan sebelum jam masuk + toleransi." />
        )}

        {/* Selfie */}
        {record.selfieThumb ? (
          <View style={{ marginTop: spacing.lg }}>
            <SectionTitle title="Bukti Selfie" />
            <Card style={styles.selfieCard}>
              <View style={styles.selfiePlaceholder}>
                <Ionicons name="person" size={40} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.selfieTitle}>Foto verifikasi tersimpan</Text>
                <Text style={styles.selfieSub}>Disimpan sebagai bukti kehadiran (retensi 1 tahun).</Text>
              </View>
              <Ionicons name="checkmark-circle" size={iconSizes.lg} color={colors.primary} />
            </Card>
          </View>
        ) : null}

        {/* Location proof */}
        {record.clockIn ? (
          <View style={{ marginTop: spacing.lg }}>
            <SectionTitle title="Bukti Lokasi" />
            <Card>
              <DetailRow icon="navigate-outline" label="Jarak dari kantor" value={record.distanceM !== null ? `${record.distanceM} m` : "—"} />
              <DetailRow icon="locate-outline" label="Akurasi GPS" value={record.accuracyM !== null ? `±${record.accuracyM} m` : "—"} />
              <DetailRow icon="location-outline" label="Koordinat" value={`${mockCompany.lat.toFixed(4)}, ${mockCompany.lng.toFixed(4)}`} />
              <Hint>Lokasi diverifikasi terhadap titik kantor ({mockCompany.name}).</Hint>
            </Card>
          </View>
        ) : null}

        {/* Correction trail */}
        {record.correctionNote ? (
          <View style={{ marginTop: spacing.lg }}>
            <SectionTitle title="Jejak Koreksi" />
            <Card>
              <DetailRow icon="create-outline" label="Perubahan" value="Disetujui admin" />
              <DetailRow icon="chatbubble-ellipses-outline" label="Catatan admin" value={record.correctionNote} />
              <Hint>Data asli tetap tersimpan di riwayat audit perusahaan.</Hint>
            </Card>
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

function SectionTitle({ title }: { title: string }) {
  return <Text style={styles.sectionTitle}>{title}</Text>;
}

function TimeCell({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, alignItems: "center", gap: 4 }}>
      <Text style={styles.timeValue}>{value}</Text>
      <Text style={styles.timeLabel}>{label}</Text>
    </View>
  );
}

function DetailRow({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Ionicons name={icon} size={iconSizes.sm} color={colors.mutedForeground} />
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue} numberOfLines={2}>{value}</Text>
    </View>
  );
}

function workDuration(clockIn: string | null, clockOut: string | null): string | null {
  if (!clockIn || !clockOut) return null;
  const [ih, im] = clockIn.split(":").map(Number);
  const [oh, om] = clockOut.split(":").map(Number);
  const minutes = oh * 60 + om - (ih * 60 + im);
  if (minutes <= 0) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h} jam ${m} menit` : `${h} jam`;
}

const styles = StyleSheet.create({
  summaryCard: {
    alignItems: "center",
    padding: spacing.lg,
  },
  dateWrap: {
    alignItems: "center",
  },
  date: {
    fontSize: font.sizes.xl,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
    letterSpacing: -0.4,
  },
  timesRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.lg,
    width: "100%",
  },
  timesDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
  },
  timeValue: {
    fontSize: font.sizes.display,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
  },
  timeLabel: {
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
  },
  durationWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: spacing.md,
    paddingTop: spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  durationText: {
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
  },
  selfieCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  selfiePlaceholder: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  selfieTitle: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.bold,
    color: colors.foreground,
  },
  selfieSub: {
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
    marginTop: 2,
    lineHeight: 17,
  },
  sectionTitle: {
    fontSize: font.sizes.lg,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
    marginBottom: spacing.sm,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.sm + 2,
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  detailLabel: {
    flex: 1,
    fontSize: font.sizes.md,
    color: colors.mutedForeground,
  },
  detailValue: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.semibold,
    color: colors.foreground,
    maxWidth: "60%",
    textAlign: "right",
  },
});