/**
 * Accept invite screen (2B.2 redesign). Employee enters invite token + sets
 * name & password. Clean form UX with inline validation.
 */

import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { Screen, Card, Button, TextField } from "../components/ui";
import { FadeInView } from "../components/animated";
import { colors, font, spacing } from "../theme";
import { setSession } from "../lib/auth";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "AcceptInvite">;

export default function AcceptInviteScreen({ navigation }: Props) {
  const [token, setToken] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(): Promise<void> {
    setError(null);
    if (token.trim().length < 10) {
      setError("Kode undangan tidak valid (minimal 10 karakter).");
      return;
    }
    if (name.trim().length < 2) {
      setError("Nama minimal 2 karakter.");
      return;
    }
    if (password.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }
    setLoading(true);
    // Mock: any token works (Fase 3 validates against API)
    await new Promise((r) => setTimeout(r, 600));
    await setSession({
      email: "andi@nusantaradigital.id",
      name: name.trim(),
      role: "employee",
      createdAt: new Date().toISOString(),
    });
    navigation.replace("MainTabs");
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <FadeInView>
            <View style={{ marginBottom: spacing.lg }}>
              <Text style={styles.title}>Terima Undangan</Text>
              <Text style={styles.subtitle}>Aktifkan akun Anda untuk mulai absensi</Text>
            </View>

            <Card>
              <TextField
                label="Kode undangan"
                value={token}
                onChangeText={setToken}
                placeholder="Contoh: INV-XXXX-XXXX"
                autoCapitalize="characters"
                leftIcon="mail-unread-outline"
              />
              <TextField
                label="Nama lengkap"
                value={name}
                onChangeText={setName}
                placeholder="Nama sesuai undangan"
                leftIcon="person-outline"
              />
              <TextField
                label="Buat password"
                value={password}
                onChangeText={setPassword}
                placeholder="Minimal 8 karakter"
                secureTextEntry
                leftIcon="lock-closed-outline"
              />

              {error ? <Text style={styles.error}>{error}</Text> : null}

              <View style={{ marginTop: spacing.sm }}>
                <Button title="Aktifkan Akun" icon="checkmark-circle-outline" onPress={() => void submit()} loading={loading} />
              </View>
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
});
