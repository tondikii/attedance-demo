/**
 * Notifications screen (2B.8 — polish). In-app inbox with unread badge,
 * mark-as-read, type icons, relative time, and a clean "tandai semua"
 * action in the header.
 */

import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen, Card, EmptyState, IconButton } from "../components/ui";
import { FadeInView } from "../components/animated";
import { colors, font, iconSizes, radius, spacing } from "../theme";
import { mockNotifications, type MobileNotification } from "../mock/data";
import { formatRelativeTime } from "../lib/date";
import { NotificationType } from "@attedance/shared";
import type { ViewStyle } from "react-native";

const TYPE_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  [NotificationType.ReminderIn]: "alarm-outline",
  [NotificationType.ReminderOut]: "alarm-outline",
  [NotificationType.LeaveSubmitted]: "calendar-outline",
  [NotificationType.LeaveResult]: "checkmark-done-outline",
  [NotificationType.CorrectionSubmitted]: "create-outline",
  [NotificationType.CorrectionResult]: "checkmark-done-outline",
  [NotificationType.TrialReminder]: "sparkles-outline",
};

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<MobileNotification[]>(mockNotifications);

  const unread = items.filter((n) => !n.isRead).length;

  function markAllRead(): void {
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  function markOne(id: string): void {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  }

  return (
    <Screen>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + spacing.md, paddingHorizontal: spacing.md, paddingBottom: spacing.xxl + insets.bottom }}
        ListHeaderComponent={
          <View style={styles.header}>
            <View>
              <Text style={styles.pageTitle}>Notifikasi</Text>
              <Text style={styles.pageSub}>
                {unread > 0 ? `${unread} belum dibaca` : "Semua sudah dibaca"}
              </Text>
            </View>
            {unread > 0 ? (
              <Pressable onPress={markAllRead} accessibilityRole="button" accessibilityLabel="Tandai semua sebagai dibaca" style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
                <Text style={styles.markAll}>Tandai semua</Text>
              </Pressable>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="notifications-off-outline"
            title="Tidak ada notifikasi"
            body="Pengingat absen dan hasil pengajuan akan muncul di sini."
          />
        }
        renderItem={({ item, index }: { item: MobileNotification; index: number }) => (
          <FadeInView delay={Math.min(index * 40, 240)}>
            <Card style={[styles.row, !item.isRead ? styles.unreadRow : null].filter(Boolean) as ViewStyle[]}>
              <View style={[styles.typeIcon, !item.isRead && styles.typeIconUnread]}>
                <Ionicons name={TYPE_ICONS[item.type] ?? "notifications-outline"} size={iconSizes.md} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.rowTitleWrap}>
                  <Text style={[styles.rowTitle, !item.isRead && { fontWeight: font.weights.extrabold }]}>{item.title}</Text>
                  {!item.isRead ? <View style={styles.unreadDot} /> : null}
                </View>
                <Text style={styles.rowBody}>{item.body}</Text>
                <Text style={styles.rowTime}>{formatRelativeTime(item.createdAt)}</Text>
              </View>
              {!item.isRead ? (
                <IconButton name="checkmark" onPress={() => markOne(item.id)} accessibilityLabel="Tandai dibaca" size={iconSizes.md} color={colors.primary} />
              ) : null}
            </Card>
          </FadeInView>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  pageTitle: {
    fontSize: font.sizes.xxl,
    fontWeight: font.weights.extrabold,
    color: colors.foreground,
    letterSpacing: -0.5,
  },
  pageSub: {
    fontSize: font.sizes.md,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  markAll: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.bold,
    color: colors.primary,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  unreadRow: {
    backgroundColor: colors.infoBg,
    borderColor: colors.primarySoft,
  },
  typeIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  typeIconUnread: {
    backgroundColor: colors.primarySoft,
  },
  rowTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  rowTitle: {
    fontSize: font.sizes.md,
    fontWeight: font.weights.bold,
    color: colors.foreground,
    flexShrink: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  rowBody: {
    fontSize: font.sizes.sm,
    color: colors.mutedForeground,
    marginTop: 2,
    lineHeight: 17,
  },
  rowTime: {
    fontSize: font.sizes.xs,
    color: colors.mutedForeground,
    marginTop: 4,
    opacity: 0.8,
  },
});