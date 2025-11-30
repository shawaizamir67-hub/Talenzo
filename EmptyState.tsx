import React from "react";
import { StyleSheet, View } from "react-native";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";

interface EmptyStateProps {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  subtitle?: string;
}

export function EmptyState({ icon, title, subtitle }: EmptyStateProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <Feather name={icon} size={64} color={theme.border} />
      <ThemedText
        type="body"
        style={[styles.title, { color: theme.textSecondary }]}
      >
        {title}
      </ThemedText>
      {subtitle ? (
        <ThemedText
          type="small"
          style={[styles.subtitle, { color: theme.textTertiary }]}
        >
          {subtitle}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing["5xl"],
    gap: Spacing.md,
  },
  title: {
    textAlign: "center",
    marginTop: Spacing.lg,
  },
  subtitle: {
    textAlign: "center",
  },
});
