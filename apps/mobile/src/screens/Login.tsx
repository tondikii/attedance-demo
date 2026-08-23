/**
 * Login screen (2B.2 redesign). Clean centered card, proper fields with
 * icons, password visibility toggle, loading state.
 */

import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Card, Button, TextField, IconButton } from "../components/ui";
import { FadeInView } from "../components/animated";
import { colors, font, iconSizes, radius, spacing } from "../theme";
import { useAuth } from "../navigation/AuthContext";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(): Promise<void> {
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Format email tidak valid.");
      return;
    }
    if (password.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }
    setLoading(true);
    // Mock: any valid combo works (Fase 3 wires real API)
    await new Promise((r) => setTimeout(r, 600));
    await signIn({
      email: email.trim(),
      name: "Andi Pratama",
      role: "employee",
      createdAt: new Date().toISOString(),
    });
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <FadeInView>
            <View style={styles.logoWrap}>
              <View style={styles.logo}>
                <Ionicons name="finger-print" size={32} color={colors.onPrimary} />
              </View>
              <Text style={styles.logoTitle}>Attedance</Text>
              <Text style={styles.logoSub}>Absensi karyawan yang mudah & terpercaya</Text>
            </View>

            <Card>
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
              <TextField
                label="Password"
                value={password}
                onChangeText={setPassword}
                placeholder="Minimal 8 karakter"
                secureTextEntry={!showPassword}
                autoComplete="password"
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
                <Button title="Masuk" icon="log-in-outline" onPress={() => void submit()} loading={loading} />
              </View>

              <View style={{ marginTop: spacing.sm }}>
                <Button title="Lupa password?" variant="ghost" onPress={() => navigation.navigate("ForgotPassword")} />
              </View>
            </Card>

            <View style={styles.footer}>
              <Text style={styles.footerText}>
                Belum punya akun?{" "}
                <Text style={styles.link} accessibilityRole="link" onPress={() => navigation.navigate("AcceptInvite")}>
                  Terima undangan
                </Text>{" "}
                dari perusahaan Anda.
              </Text>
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
    justifyContent: "center",
    padding: spacing.lg,
  },
  logoWrap: {
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  logoTitle: {
    fontSize: font.sizes.xxl,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
    letterSpacing: -0.5,
  },
  logoSub: {
    fontSize: font.sizes.md,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  error: {
    fontSize: font.sizes.md,
    color: colors.destructive,
    marginBottom: spacing.xs,
  },
  footer: {
    marginTop: spacing.lg,
    alignItems: "center",
  },
  footerText: {
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
    textAlign: "center",
  },
  link: {
    color: colors.primary,
    fontWeight: font.weights.semibold,
    textDecorationLine: "underline",
  },
});
