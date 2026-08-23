/**
 * Help screen (new — polish). Simple FAQ accordion so employees understand
 * the attendance rules: radius, grace period, alpha, corrections, offline.
 */

import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen, Card, InlineBanner } from "../components/ui";
import { FadeInView } from "../components/animated";
import { colors, font, iconSizes, spacing } from "../theme";
import { mockFaq, type FaqItem } from "../mock/data";

export default function HelpScreen() {
  const insets = useSafeAreaInsets();
  const [openId, setOpenId] = useState<string | null>(mockFaq[0]?.question ?? null);

  return (
    <Screen>
      <FlatList
        data={mockFaq}
        keyExtractor={(item) => item.question}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xxl + insets.bottom }}
        ListHeaderComponent={
          <View style={{ marginBottom: spacing.md }}>
            <Text style={styles.pageTitle}>Panduan & FAQ</Text>
            <Text style={styles.pageSub}>Jawaban singkat seputar absensi</Text>
            <View style={{ marginTop: spacing.md }}>
              <InlineBanner
                tone="info"
                title="Butuh bantuan lain?"
                body="Hubungi admin perusahaan Anda untuk pertanyaan lebih lanjut."
              />
            </View>
          </View>
        }
        renderItem={({ item, index }: { item: FaqItem; index: number }) => {
          const open = openId === item.question;
          return (
            <FadeInView delay={Math.min(index * 40, 240)}>
              <Card style={styles.item}>
                <Pressable
                  onPress={() => setOpenId(open ? null : item.question)}
                  accessibilityRole="button"
                  accessibilityLabel={item.question}
                  accessibilityState={{ expanded: open }}
                  style={({ pressed }) => [styles.questionRow, { opacity: pressed ? 0.7 : 1 }]}
                >
                  <Text style={styles.question}>{item.question}</Text>
                  <Ionicons
                    name={open ? "chevron-up" : "chevron-down"}
                    size={iconSizes.sm}
                    color={colors.mutedForeground}
                  />
                </Pressable>
                {open ? (
                  <View style={styles.answerWrap}>
                    <Text style={styles.answer}>{item.answer}</Text>
                  </View>
                ) : null}
              </Card>
            </FadeInView>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  item: {
    padding: 0,
    marginBottom: spacing.sm,
    overflow: "hidden",
  },
  questionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    padding: spacing.md,
  },
  question: {
    flex: 1,
    fontSize: font.sizes.md,
    fontWeight: font.weights.bold,
    color: colors.foreground,
  },
  answerWrap: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  answer: {
    fontSize: font.sizes.md,
    color: colors.mutedForeground,
    lineHeight: 21,
  },
});