/**
 * Reset password screen (new — completeness for F-05). Employee enters the
 * reset token from email + new password. Mock for Fase 2; real token
 * validation arrives in Fase 3 via API.
 */

import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Card, Button, TextField, IconButton } from "../components/ui";
import { FadeInView } from "../components/animated";
import { colors, font, iconSizes, spacing } from "../theme";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "ResetPassword">;

export default function ResetPasswordScreen({ navigation }: Props) {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(): Promise<void> {
    setError(null);
    if (token.trim().length < 10) {
      setError("Kode reset tidak valid. Periksa email Anda.");
      return;
    }
    if (password.length < 8) {
      setError("Password baru minimal 8 karakter.");
      return;
    }
    setLoading(true);
    // Mock: any token works (Fase 3 validates against API)
    await new Promise((r) => setTimeout(r, 600));
    setLoading(false);
    setDone(true);
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <FadeInView>
            <View style={{ marginBottom: spacing.lg }}>
              <Text style={styles.title}>Buat Password Baru</Text>
              <Text style={styles.subtitle}>Masukkan kode reset dan password baru Anda</Text>
            </View>

            <Card>
              {done ? (
                <View style={styles.successBox}>
                  <Ionicons name="checkmark-circle" size={44} color={colors.primary} />
                  <Text style={styles.successTitle}>Password diperbarui</Text>
                  <Text style={styles.successBody}>Silakan masuk dengan password baru Anda.</Text>
                  <View style={{ marginTop: spacing.md, alignSelf: "stretch" }}>
                    <Button title="Kembali ke Login" icon="log-in-outline" onPress={() => navigation.navigate("Login")} />
                  </View>
                </View>
              ) : (
                <>
                  <TextField
                    label="Kode reset"
                    value={token}
                    onChangeText={setToken}
                    placeholder="Kode dari email Anda"
                    autoCapitalize="characters"
                    leftIcon="key-outline"
                  />
                  <TextField
                    label="Password baru"
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Minimal 8 karakter"
                    secureTextEntry={!showPassword}
                    autoComplete="new-password"
                    leftIcon="lock-closed-outline"
                    rightElement={
                      <IconButton
                        name={showPassword ? "eye-off-outline" : "eye-outline"}
                        onPress={() => setShowPassword((v) => !v)}
                        accessibilityLabel={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                        size={iconSizes.md}
                        color={colors.mutedForeground}
                      />
                    }
                  />
                  {error ? <Text style={styles.error}>{error}</Text> : null}
                  <View style={{ marginTop: spacing.sm }}>
                    <Button title="Perbarui Password" icon="checkmark-circle-outline" onPress={() => void submit()} loading={loading} />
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