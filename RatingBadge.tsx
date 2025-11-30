import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface RatingBadgeProps {
  type: "gold" | "silver" | "bronze" | null;
}

export default function RatingBadge({ type }: RatingBadgeProps) {
  if (!type) return null;

  const colors = {
    gold: "#FFD700",
    silver: "#C0C0C0",
    bronze: "#CD7F32",
  };

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: colors[type] || "#999" },
      ]}
    >
      <Text style={styles.text}>
        {type.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginTop: 6,
  },
  text: {
    color: "#000",
    fontWeight: "800",
    fontSize: 12,
  },
});
