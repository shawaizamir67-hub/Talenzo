import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Audio } from "expo-av";
import { Ionicons } from "@expo/vector-icons";

interface AudioMessagePlayerProps {
  url: string;
  duration: number;
}

export default function AudioMessagePlayer({ url, duration }: AudioMessagePlayerProps) {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [playing, setPlaying] = useState(false);

  async function playAudio() {
    if (playing && sound) {
      await sound.stopAsync();
      setPlaying(false);
      return;
    }

    const { sound: snd } = await Audio.Sound.createAsync({ uri: url });
    setSound(snd);

    snd.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinish) {
        setPlaying(false);
      }
    });

    setPlaying(true);
    await snd.playAsync();
  }

  return (
    <TouchableOpacity
      onPress={playAudio}
      style={{
        flexDirection: "row",
        alignItems: "center",
        padding: 10,
      }}
    >
      <Ionicons
        name={playing ? "pause-circle" : "play-circle"}
        size={34}
        color="#42A5F5"
      />
      <Text style={{ marginLeft: 10, color: "#999" }}>
        {duration}"
      </Text>
    </TouchableOpacity>
  );
}
