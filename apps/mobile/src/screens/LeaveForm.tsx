/**
 * Leave form (2B.6 redesign). Submit leave/sick with date range (custom
 * DatePicker), type, reason, optional attachment. Proper form UX with
 * inline validation and success state.
 */

import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Card, Button, TextField, ErrorText, SegmentedControl, Hint } from "../components/ui";
import { DatePickerField } from "../components/DatePicker";
import { today } from "../lib/date";
import { FadeInView } from "../components/animated";
import { colors, font, radius, spacing } from "../theme";
import { mockLeaves, type MobileLeave } from "../mock/data";
import { LeaveStatus, LeaveType } from "@attedance/shared";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "LeaveForm">;

export default function LeaveFormScreen({ navigation }: Props) {
  const [type, setType] = useState<LeaveType>(LeaveType.Leave);
  const [startDate, setStartDate] = useState(today());
  const [endDate, setEndDate] = useState(today());
  const [reason, setReason] = useState("");
  const [attachment, setAttachment] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ startDate?: string; endDate?: string; reason?: string }>({});
  const [submitted, setSubmitted] = useState(false);

  function submit(): void {
    setError(null);
    const errors: typeof fieldErrors = {};
    if (endDate < startDate) errors.endDate = "Tanggal selesai harus setelah tanggal mulai.";
    if (reason.trim().length < 3) errors.reason = "Alasan minimal 3 karakter.";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const item: MobileLeave = {
      id: `leave-${Date.now()}`,
      startDate,
      endDate,
      type,
      reason: reason.trim(),
      status: LeaveStatus.Pending,
      approverNote: null,
      createdAt: today(),
    };
    mockLeaves.unshift(item);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      navigation.goBack();
    }, 1500);
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen>
        <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <FadeInView>
            <Card>
              <Text style={styles.title}>Ajukan Izin / Sakit</Text>
              <Text style={styles.subtitle}>Pengajuan akan ditinjau admin</Text>

              <View style={{ marginTop: spacing.md }}>
                <SegmentedControl<LeaveType>
                  options={[
                    { value: LeaveType.Leave, label: "Izin" },
                    { value: LeaveType.Sick, label: "Sakit" },
                  ]}
                  value={type}
                  onChange={setType}
                />
              </View>

              <DatePickerField
                label="Tanggal mulai"
                value={startDate}
                onChange={setStartDate}
                minDate={today()}
                error={fieldErrors.startDate}
              />
              <DatePickerField
                label="Tanggal selesai"
                value={endDate}
                onChange={setEndDate}
                minDate={startDate}
                error={fieldErrors.endDate}
              />

              <TextField
                label="Alasan"
                value={reason}
                onChangeText={setReason}
                placeholder={type === LeaveType.Sick ? "Jelaskan kondisi kesehatan Anda…" : "Jelaskan alasan izin…"}
                multiline
                numberOfLines={3}
                error={fieldErrors.reason}
                style={styles.multiline}
              />

              {/* Attachment (mock picker) */}
              <Text style={styles.fieldLabel}>Lampiran (opsional)</Text>
              <Pressable
                onPress={() => setAttachment(attachment ? null : "surat-dokter.jpg")}
                accessibilityRole="button"
                accessibilityLabel={attachment ? "Hapus lampiran" : "Lampirkan foto surat dokter"}
                accessibilityState={{ selected: !!attachment }}
                style={({ pressed }) => [styles.attachBox, { opacity: pressed ? 0.7 : 1 }]}
              >
                <Ionicons name={attachment ? "document-attach" : "add"} size={20} color={colors.primary} />
                <Text style={styles.attachText}>
                  {attachment ? `✓ ${attachment} — ketuk untuk hapus` : "Lampirkan foto surat dokter (mock)"}
                </Text>
              </Pressable>

              {error ? <ErrorText>{error}</ErrorText> : null}
              {submitted ? (
                <View style={styles.successBox}>
                  <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                  <Text style={styles.successText}>Pengajuan terkirim — menunggu persetujuan admin.</Text>
                </View>
              ) : null}

              <View style={{ marginTop: spacing.sm }}>
                <Button title="Kirim Pengajuan" icon="send-outline" onPress={submit} />
              </View>
              <Hint>Izin disetujui akan mengubah status kehadiran di hari tersebut.</Hint>
            </Card>
          </FadeInView>
        </ScrollView>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: font.sizes.xl,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: font.sizes.md,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  multiline: {
    minHeight: 88,
    textAlignVertical: "top",
    paddingTop: spacing.md - 4,
  },
  fieldLabel: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.semibold,
    color: colors.foreground,
    marginBottom: spacing.xs + 2,
  },
  attachBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: "dashed",
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.md,
    minHeight: 56,
  },
  attachText: {
    fontSize: font.sizes.md,
    color: colors.primary,
    fontWeight: font.weights.semibold,
  },
  successBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  successText: {
    fontSize: font.sizes.md,
    color: colors.primaryDark,
    fontWeight: font.weights.semibold,
    flex: 1,
  },
});
