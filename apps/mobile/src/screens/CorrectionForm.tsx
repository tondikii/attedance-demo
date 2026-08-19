/**
 * Correction form (2B.7 redesign). Request attendance correction with custom
 * DatePicker, kind selector, reason, optional proof. Inline validation.
 */

import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Card, Button, TextField, ErrorText, Hint } from "../components/ui";
import { DatePickerField } from "../components/DatePicker";
import { today } from "../lib/date";
import { FadeInView } from "../components/animated";
import { colors, font, radius, spacing } from "../theme";
import { mockCorrections, type MobileCorrection } from "../mock/data";
import { CorrectionKind, CorrectionStatus } from "@attedance/shared";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "CorrectionForm">;

const KIND_OPTIONS: { value: CorrectionKind; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: CorrectionKind.ForgotIn, label: "Lupa clock-in", icon: "log-in-outline" },
  { value: CorrectionKind.ForgotOut, label: "Lupa clock-out", icon: "log-out-outline" },
  { value: CorrectionKind.GpsFail, label: "GPS gagal", icon: "navigate-outline" },
  { value: CorrectionKind.WrongTime, label: "Salah jam", icon: "time-outline" },
  { value: CorrectionKind.Other, label: "Lainnya", icon: "ellipsis-horizontal" },
];

export default function CorrectionFormScreen({ navigation }: Props) {
  const [date, setDate] = useState(today());
  const [kind, setKind] = useState<CorrectionKind>(CorrectionKind.ForgotIn);
  const [reason, setReason] = useState("");
  const [proof, setProof] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ reason?: string }>({});
  const [submitted, setSubmitted] = useState(false);

  function submit(): void {
    setError(null);
    const errors: typeof fieldErrors = {};
    if (reason.trim().length < 3) errors.reason = "Alasan minimal 3 karakter.";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const item: MobileCorrection = {
      id: `correction-${Date.now()}`,
      date,
      kind,
      reason: reason.trim(),
      status: CorrectionStatus.Pending,
      approverNote: null,
      createdAt: today(),
    };
    mockCorrections.unshift(item);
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
              <Text style={styles.title}>Ajukan Koreksi</Text>
              <Text style={styles.subtitle}>Perbaiki catatan kehadiran yang salah</Text>

              <View style={{ marginTop: spacing.md }}>
                <DatePickerField label="Tanggal kehadiran" value={date} onChange={setDate} maxDate={today()} />
              </View>

              <Text style={styles.fieldLabel}>Jenis koreksi</Text>
              <View style={styles.kindGrid}>
                {KIND_OPTIONS.map((opt) => {
                  const active = kind === opt.value;
                  return (
                    <Pressable
                      key={opt.value}
                      onPress={() => setKind(opt.value)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      style={({ pressed }) => [
                        styles.kindItem,
                        active && styles.kindItemActive,
                        { opacity: pressed ? 0.8 : 1 },
                      ]}
                    >
                      <Ionicons name={opt.icon} size={16} color={active ? colors.onPrimary : colors.mutedForeground} />
                      <Text style={[styles.kindText, active && { color: colors.onPrimary }]}>{opt.label}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <TextField
                label="Alasan"
                value={reason}
                onChangeText={setReason}
                placeholder="Jelaskan koreksi yang diminta…"
                multiline
                numberOfLines={3}
                error={fieldErrors.reason}
                style={styles.multiline}
              />

              {/* Proof (mock picker) */}
              <Text style={styles.fieldLabel}>Bukti (opsional)</Text>
              <Pressable
                onPress={() => setProof(proof ? null : "bukti-gps.jpg")}
                accessibilityRole="button"
                accessibilityLabel={proof ? "Hapus bukti" : "Lampirkan bukti pendukung"}
                accessibilityState={{ selected: !!proof }}
                style={({ pressed }) => [styles.attachBox, { opacity: pressed ? 0.7 : 1 }]}
              >
                <Ionicons name={proof ? "document-attach" : "add"} size={20} color={colors.primary} />
                <Text style={styles.attachText}>
                  {proof ? `✓ ${proof} — ketuk untuk hapus` : "Lampirkan bukti pendukung (mock)"}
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
              <Hint>Koreksi disetujui akan memperbarui data kehadiran + menyimpan jejak audit.</Hint>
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
  fieldLabel: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.semibold,
    color: colors.foreground,
    marginBottom: spacing.xs + 2,
  },
  kindGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  kindItemWrap: {
    flexBasis: "48%",
    flexGrow: 1,
  },
  kindItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 48,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  kindItemActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  kindText: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.semibold,
    color: colors.mutedForeground,
  },
  multiline: {
    minHeight: 88,
    textAlignVertical: "top",
    paddingTop: spacing.md - 4,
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
