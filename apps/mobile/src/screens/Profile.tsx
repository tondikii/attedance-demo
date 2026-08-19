/**
 * Profile screen (2B.8 redesign). Employee profile, read-only company
 * schedule & location, subscription/trial status, and logout.
 */

import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen, Card, Button, Avatar, StatusBadge, SectionHeader } from "../components/ui";
import { FadeInView } from "../components/animated";
import { colors, font, iconSizes, radius, spacing } from "../theme";
import { mockCompany, mockEmployee } from "../mock/data";
import { clearSession } from "../lib/auth";
import { UserStatus } from "@attedance/shared";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { MainTabParamList } from "../navigation/types";

type Props = BottomTabScreenProps<MainTabParamList, "ProfileTab">;

export default function ProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();

  async function logout(): Promise<void> {
    await clearSession();
    navigation.getParent()?.reset({ index: 0, routes: [{ name: "Login" }] });
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xxl + insets.bottom }} showsVerticalScrollIndicator={false}>
        <FadeInView delay={0}>
          <Card style={styles.profileCard}>
            <Avatar name={mockEmployee.name} size={64} />
            <Text style={styles.name}>{mockEmployee.name}</Text>
            <Text style={styles.email}>{mockEmployee.email}</Text>
            <View style={{ marginTop: spacing.sm }}>
              <StatusBadge status={UserStatus.Active} />
            </View>
          </Card>
        </FadeInView>

        <FadeInView delay={80}>
          <SectionHeader title="Jadwal & Lokasi Kantor" />
          <Card>
            <InfoRow icon="time-outline" label="Jam kerja" value={`${mockCompany.scheduleIn} – ${mockCompany.scheduleOut}`} />
            <InfoRow icon="hourglass-outline" label="Toleransi keterlambatan" value={`${mockCompany.graceMinutes} menit`} />
            <InfoRow icon="navigate-outline" label="Radius kantor" value={`${mockCompany.radiusM} m`} />
            <InfoRow icon="location-outline" label="Alamat" value={mockCompany.address} />
            <InfoRow icon="compass-outline" label="Koordinat" value={`${mockCompany.lat.toFixed(4)}, ${mockCompany.lng.toFixed(4)}`} />
          </Card>
        </FadeInView>

        <FadeInView delay={160}>
          <SectionHeader title="Langganan" />
          <Card style={styles.subCard}>
            <View style={styles.subIcon}>
              <Ionicons name="sparkles" size={iconSizes.md} color={colors.primaryDark} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.subTitle}>Trial aktif</Text>
              <Text style={styles.subBody}>Semua fitur tersedia hingga masa trial berakhir.</Text>
            </View>
            <StatusBadge status={UserStatus.Active} />
          </Card>
        </FadeInView>

        <FadeInView delay={240}>
          <View style={{ marginTop: spacing.lg }}>
            <Button title="Keluar" variant="danger" icon="log-out-outline" onPress={() => void logout()} />
          </View>
        </FadeInView>
      </ScrollView>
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
  profileCard: {
    alignItems: "center",
    padding: spacing.lg,
  },
  name: {
    fontSize: font.sizes.xl,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
    marginTop: spacing.sm,
  },
  email: {
    fontSize: font.sizes.md,
    color: colors.mutedForeground,
    marginTop: 2,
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
