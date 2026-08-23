/**
 * Profile screen (2B.8 — polish). Employee identity, subscription/trial
 * status, and a settings menu: notification preference, help & FAQ,
 * about app, and logout. Schedule & location stay on Home (single source).
 */

import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen, Card, Button, Avatar, StatusBadge, MenuRow, SwitchRow, SectionHeader } from "../components/ui";
import { FadeInView } from "../components/animated";
import { colors, font, iconSizes, radius, spacing } from "../theme";
import { mockCompany, mockEmployee, mockNotificationSettings, APP_VERSION } from "../mock/data";
import { useAuth } from "../navigation/AuthContext";
import { UserStatus } from "@attedance/shared";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { MainTabParamList } from "../navigation/types";

type Props = BottomTabScreenProps<MainTabParamList, "ProfileTab">;

export default function ProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();
  const [settings, setSettings] = useState(mockNotificationSettings);

  async function logout(): Promise<void> {
    await signOut();
  }

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + spacing.md, paddingHorizontal: spacing.md, paddingBottom: spacing.xxl + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <FadeInView delay={0}>
          <Card style={styles.profileCard}>
            <Avatar name={mockEmployee.name} size={56} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{mockEmployee.name}</Text>
              <Text style={styles.email}>{mockEmployee.email}</Text>
              <View style={{ marginTop: spacing.sm }}>
                <StatusBadge status={UserStatus.Active} />
              </View>
            </View>
          </Card>
        </FadeInView>

        <FadeInView delay={80}>
          <SectionHeader title="Keanggotaan" />
          <Card style={styles.subCard}>
            <View style={styles.subIcon}>
              <Ionicons name="sparkles" size={iconSizes.md} color={colors.primaryDark} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.subTitle}>Perusahaan dalam masa coba</Text>
              <Text style={styles.subBody}>
                {mockCompany.name} menggunakan semua fitur selama masa coba 14 hari.
              </Text>
            </View>
            <StatusBadge status={UserStatus.Active} />
          </Card>
        </FadeInView>

        <FadeInView delay={160}>
          <SectionHeader title="Pengaturan" />
          <SwitchRow
            icon="alarm-outline"
            title="Pengingat absen"
            subtitle="Notifikasi sebelum jam masuk dan pulang"
            value={settings.reminderEnabled}
            onValueChange={(v) => setSettings((s) => ({ ...s, reminderEnabled: v }))}
          />
          <SwitchRow
            icon="notifications-outline"
            title="Hasil pengajuan"
            subtitle="Notifikasi saat izin/koreksi disetujui atau ditolak"
            value={settings.leaveResultEnabled}
            onValueChange={(v) => setSettings((s) => ({ ...s, leaveResultEnabled: v }))}
          />
        </FadeInView>

        <FadeInView delay={240}>
          <SectionHeader title="Bantuan" />
          <MenuRow
            icon="help-circle-outline"
            title="Panduan & FAQ"
            subtitle="Cara absen, toleransi, dan pertanyaan umum"
            onPress={() => navigation.getParent()?.navigate("Help")}
          />
          <MenuRow
            icon="information-circle-outline"
            title="Tentang Aplikasi"
            subtitle={`Attedance versi ${APP_VERSION}`}
          />
        </FadeInView>

        <FadeInView delay={300}>
          <View style={{ marginTop: spacing.lg }}>
            <Button title="Keluar" variant="danger" icon="log-out-outline" onPress={() => void logout()} />
          </View>
        </FadeInView>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
  },
  name: {
    fontSize: font.sizes.xl,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
  },
  email: {
    fontSize: font.sizes.md,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  subCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  subIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  subTitle: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.bold,
    color: colors.foreground,
  },
  subBody: {
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
    marginTop: 2,
    lineHeight: 17,
  },
});