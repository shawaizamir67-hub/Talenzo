import { Audio } from "expo-av";
import * as FileSystem from "expo-file-system";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "./firebaseConfig";

export async function recordAudio(): Promise<{ uri: string; duration: number } | null> {
  try {
    const { granted } = await Audio.requestPermissionsAsync();
    if (!granted) return null;

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
    });

    const recording = new Audio.Recording();
    await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
    await recording.startAsync();

    return { uri: "", duration: 0 }; // Return early, to be completed by stopRecording
  } catch (error) {
    console.error("Failed to record audio:", error);
    return null;
  }
}

export async function stopRecording(recording: Audio.Recording): Promise<{ uri: string; duration: number } | null> {
  try {
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    const status = await recording.getStatusAsync();

    if (!uri) return null;

    return {
      uri,
      duration: Math.floor((status.durationMillis || 0) / 1000),
    };
  } catch (error) {
    console.error("Failed to stop recording:", error);
    return null;
  }
}

export async function uploadAudio(audioUri: string, chatId: string): Promise<string | null> {
  try {
    const response = await fetch(audioUri);
    const blob = await response.blob();

    const storageRef = ref(storage, `audioMessages/${chatId}/${Date.now()}.m4a`);
    await uploadBytes(storageRef, blob);
    const downloadUrl = await getDownloadURL(storageRef);

    return downloadUrl;
  } catch (error) {
    console.error("Failed to upload audio:", error);
    return null;
  }
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}
