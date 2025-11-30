import React from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from "react-native";

const emojis = ["❤️", "😂", "🔥", "👍", "👎", "😮"];

export default function ReactionPopup({ onSelect }: { onSelect: (emoji: string) => void }) {
  return (
    <View style={styles.container}>
      {emojis.map((emoji) => (
        <TouchableOpacity
          key={emoji}
          style={styles.reactionBtn}
          onPress={() => onSelect(emoji)}
        >
          <Animated.Text
            style={[
              styles.reactionText,
              { transform: [{ scale: 1.15 }] },
            ]}
          >
            {emoji}
          </Animated.Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#222",
    padding: 8,
    borderRadius: 30,
    position: "absolute",
    bottom: 60,
    left: 40,
    right: 40,
    justifyContent: "space-evenly",
  },
  reactionBtn: { padding: 6 },
  reactionText: { fontSize: 28 },
});
