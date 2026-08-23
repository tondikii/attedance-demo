/**
 * Forgot password screen (2B.2 redesign). Email input with success state
 * (mock — real reset email in Fase 3 via Resend).
 */

import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Card, Button, TextField } from "../components/ui";
import { FadeInView } from "../components/animated";
import { colors, font, spacing } from "../theme";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "ForgotPassword">;

export default function ForgotPasswordScreen({ navigation }: Props) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  function submit(): void {
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Format email tidak valid.");
      return;
    }
    setSent(true);
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <FadeInView>
            <View style={{ marginBottom: spacing.lg }}>
              <Text style={styles.title}>Lupa Password</Text>
              <Text style={styles.subtitle}>Kami kirim link reset ke email Anda</Text>
            </View>

            <Card>
              {sent ? (
                <View style={styles.successBox}>
                  <Ionicons name="mail-open-outline" size={40} color={colors.primary} />
                  <Text style={styles.successTitle}>Link terkirim</Text>
                  <Text style={styles.successBody}>
                    Kami telah mengirim link reset ke {email.trim()}. Periksa kotak masuk, termasuk folder spam.
                  </Text>
                  <View style={{ alignSelf: "stretch", marginTop: spacing.xs }}>
                    <Button title="Saya Sudah Punya Kode" variant="secondary" onPress={() => navigation.navigate("ResetPassword")} />
                  </View>
                </View>
              ) : (
                <>
                  <TextField
                    label="Email"
                    value={email}
                    onChangeText={setEmail}
                    placeholder="nama@perusahaan.id"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    leftIcon="mail-outline"
                  />
                  {error ? <Text style={styles.error}>{error}</Text> : null}
                  <View style={{ marginTop: spacing.sm }}>
                    <Button title="Kirim Link Reset" icon="send-outline" onPress={submit} />
                  </View>
                </>
              )}
            </Card>

            <View style={{ marginTop: spacing.lg }}>
              <Button title="Kembali ke Login" variant="ghost" onPress={() => navigation.navigate("Login")} />
            </View>
          </FadeInView>
        </ScrollView>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    padding: spacing.lg,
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
  error: {
    fontSize: font.sizes.md,
    color: colors.destructive,
    marginBottom: spacing.xs,
  },
  successBox: {
    alignItems: "center",
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  successTitle: {
    fontSize: font.sizes.xl,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
  },
  successBody: {
    fontSize: font.sizes.md,
    color: colors.mutedForeground,
    textAlign: "center",
    lineHeight: 21,
  },
});
