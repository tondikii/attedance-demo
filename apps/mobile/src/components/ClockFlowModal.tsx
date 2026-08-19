/**
 * Clock flow mock (2B.4 redesign). Simulates selfie + GPS capture and the
 * validation errors the real API will return (outside radius, bad accuracy,
 * mock location). Clean step indicator, proper buttons, no emoji icons.
 */

import { useState } from "react";
import { Modal, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "./ui";
import { colors, font, radius, spacing } from "../theme";

export type ClockError = "outside_radius" | "bad_accuracy" | "mock_location" | "no_selfie" | null;

type Step = "selfie" | "gps" | "error" | "success";

const STEPS: { key: Step; label: string }[] = [
  { key: "selfie", label: "Selfie" },
  { key: "gps", label: "Lokasi" },
  { key: "success", label: "Selesai" },
];

export function ClockFlowModal({
  visible,
  kind,
  onClose,
  onSuccess,
  errorOverride = null,
}: {
  visible: boolean;
  kind: "clock_in" | "clock_out";
  onClose: () => void;
  onSuccess: () => void;
  /** Dev/QA override to force a specific error case deterministically. */
  errorOverride?: ClockError;
}) {
  const [step, setStep] = useState<Step>("selfie");
  const [error, setError] = useState<ClockError>(null);

  const isIn = kind === "clock_in";

  function next(): void {
    if (step === "selfie") {
      setStep("gps");
      return;
    }
    if (step === "gps") {
      if (errorOverride) {
        setError(errorOverride);
        setStep("error");
        return;
      }
      const roll = Math.random();
      if (roll < 0.75) {
        setStep("success");
        onSuccess();
      } else {
        setError(roll < 0.8 ? "outside_radius" : roll < 0.9 ? "bad_accuracy" : "mock_location");
        setStep("error");
      }
    }
  }

  function reset(): void {
    setStep("selfie");
    setError(null);
  }

  function close(): void {
    reset();
    onClose();
  }

  const errorTitle = (): string => {
    switch (error) {
      case "outside_radius":
        return "Di luar jangkauan kantor";
      case "bad_accuracy":
        return "Akurasi GPS rendah";
      case "mock_location":
        return "Lokasi palsu terdeteksi";
      case "no_selfie":
        return "Selfie tidak tersedia";
      default:
        return "Terjadi kesalahan";
    }
  };

  const errorMessage = (): string => {
    switch (error) {
      case "outside_radius":
        return "Anda berada di luar area kantor. Mendekatlah ke area kantor lalu coba lagi.";
      case "bad_accuracy":
        return "Akurasi GPS di bawah standar. Aktifkan GPS akurasi tinggi lalu coba lagi.";
      case "mock_location":
        return "Aplikasi lokasi palsu terdeteksi. Nonaktifkan lalu coba lagi.";
      case "no_selfie":
        return "Foto selfie gagal diambil. Izinkan akses kamera lalu coba lagi.";
      default:
        return "Terjadi kesalahan. Coba lagi.";
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {/* Step indicator */}
          <View style={styles.steps}>
            {STEPS.map((s, index) => {
              const active = s.key === step;
              const done = (s.key === "selfie" && (step === "gps" || step === "success" || step === "error")) ||
                (s.key === "gps" && (step === "success" || step === "error"));
              return (
                <View key={s.key} style={styles.stepItem}>
                  <View style={[styles.stepDot, active && styles.stepDotActive, done && styles.stepDotDone]}>
                    {done ? (
                      <Ionicons name="checkmark" size={12} color={colors.onPrimary} />
                    ) : (
                      <Text style={[styles.stepNum, active && { color: colors.onPrimary }]}>{index + 1}</Text>
                    )}
                  </View>
                  <Text style={[styles.stepLabel, active && { color: colors.primary, fontWeight: font.weights.bold }]}>{s.label}</Text>
                </View>
              );
            })}
          </View>

          {step === "selfie" && (
            <>
              <Text style={styles.title}>Ambil Selfie</Text>
              <Text style={styles.subtitle}>Foto wajah wajib untuk verifikasi {isIn ? "absensi masuk" : "absensi pulang"}</Text>
              <View style={styles.selfieBox}>
                <Ionicons name="camera" size={56} color={colors.mutedForeground} />
                <Text style={styles.selfieHint}>Pastikan wajah terlihat jelas</Text>
              </View>
              <Button title="Ambil Foto" icon="camera-outline" onPress={next} />
            </>
          )}

          {step === "gps" && (
            <>
              <Text style={styles.title}>Validasi Lokasi</Text>
              <Text style={styles.subtitle}>Memastikan Anda berada di area kantor</Text>
              <View style={styles.gpsBox}>
                <Ionicons name="navigate" size={40} color={colors.primary} />
                <Text style={styles.coords}>Lat -6.2088 · Lng 106.8456</Text>
                <Text style={styles.accuracy}>Akurasi ±12 m · Radius {150} m</Text>
              </View>
              <Button title="Validasi Lokasi" icon="location-outline" onPress={next} />
            </>
          )}

          {step === "error" && (
            <>
              <View style={styles.errorIcon}>
                <Ionicons name="alert-circle" size={40} color={colors.destructive} />
              </View>
              <Text style={[styles.title, { color: colors.destructive }]}>{errorTitle()}</Text>
              <Text style={styles.errorBody}>{errorMessage()}</Text>
              <Button title="Coba Lagi" icon="refresh" onPress={reset} />
            </>
          )}

          {step === "success" && (
            <>
              <View style={styles.successIcon}>
                <Ionicons name="checkmark-circle" size={48} color={colors.primary} />
              </View>
              <Text style={[styles.title, { color: colors.primary }]}>
                {isIn ? "Absen Masuk Berhasil" : "Absen Pulang Berhasil"}
              </Text>
              <Text style={styles.errorBody}>
                {isIn ? "Clock-in tercatat. Status: tepat waktu." : "Clock-out tercatat. Sampai jumpa!"}
              </Text>
              <Button title="Selesai" onPress={close} />
            </>
          )}

          {step !== "success" && (
            <View style={{ marginTop: spacing.sm }}>
              <Button title="Batal" variant="ghost" onPress={close} />
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
  card: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  steps: {
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },
  stepItem: {
    alignItems: "center",
    gap: 4,
  },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  stepDotActive: {
    backgroundColor: colors.primary,
  },
  stepDotDone: {
    backgroundColor: colors.primary,
  },
  stepNum: {
    fontSize: font.sizes.sm,
    fontWeight: font.weights.bold,
    color: colors.mutedForeground,
  },
  stepLabel: {
    fontSize: font.sizes.xs,
    color: colors.mutedForeground,
  },
  title: {
    fontSize: font.sizes.xl,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
    textAlign: "center",
  },
  subtitle: {
    fontSize: font.sizes.md,
    color: colors.mutedForeground,
    textAlign: "center",
    marginTop: 4,
    marginBottom: spacing.md,
  },
  selfieBox: {
    height: 180,
    borderRadius: radius.md,
    backgroundColor: colors.muted,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  selfieHint: {
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
  },
  gpsBox: {
    alignItems: "center",
    backgroundColor: colors.muted,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: 6,
  },
  coords: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.semibold,
    color: colors.foreground,
    marginTop: spacing.sm,
  },
  accuracy: {
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
  },
  errorIcon: {
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  successIcon: {
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  errorBody: {
    fontSize: font.sizes.md,
    color: colors.mutedForeground,
    textAlign: "center",
    lineHeight: 21,
    marginBottom: spacing.md,
    marginTop: spacing.xs,
  },
});
