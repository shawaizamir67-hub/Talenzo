import React from "react";
import { Text, View } from "react-native";

export default function VerifiedBadge() {
  return (
    <View
      style={{
        backgroundColor: "#1DA1F2",
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 12,
        marginLeft: 6,
      }}
    >
      <Text style={{ color: "white", fontWeight: "800", fontSize: 12 }}>
        ✔
      </Text>
    </View>
  );
}
