import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { auth } from "../firebase/firebaseConfig";
import { getAdminMessages, markMessageAsRead } from "../firebase/adminMessageService";
import { useTheme } from "../hooks/useTheme";
import { timeAgo } from "../utils/timeAgo";

export default function AdminMessages() {
  const [messages, setMessages] = useState<any[]>([]);
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 5000);
    return () => clearInterval(interval);
  }, []);

  async function loadMessages() {
    if (!auth.currentUser) return;
    const msgs = await getAdminMessages(auth.currentUser.uid);
    setMessages(msgs.sort((a: any, b: any) => (b.timestamp || 0) - (a.timestamp || 0)));
  }

  async function handleMarkRead(msgId: string) {
    if (!auth.currentUser) return;
    await markMessageAsRead(auth.currentUser.uid, msgId);
    loadMessages();
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 80 }]}>
      <Text style={[styles.header, { color: theme.text }]}>Admin Messages</Text>

      {messages.length === 0 ? (
        <Text style={[styles.empty, { color: theme.textTertiary }]}>No messages</Text>
      ) : (
        <FlatList
          data={messages}
          keyExtractor={(item: any) => item.id}
          renderItem={({ item }: { item: any }) => (
            <TouchableOpacity
              onPress={() => handleMarkRead(item.id)}
              style={[
                styles.messageCard,
                {
                  backgroundColor: item.read ? theme.backgroundSecondary : theme.primary,
                  borderLeftColor: item.broadcast ? "#FF9800" : "#42A5F5",
                },
              ]}
            >
              <Text style={[styles.title, { color: item.read ? theme.text : "#fff" }]}>
                {item.title}
              </Text>
              <Text style={[styles.body, { color: item.read ? theme.textTertiary : "#e0e0e0" }]}>
                {item.body}
              </Text>
              <View style={styles.footer}>
                <Text style={[styles.time, { color: item.read ? theme.textTertiary : "#b0b0b0" }]}>
                  {timeAgo(item.timestamp)}
                </Text>
                {item.broadcast && (
                  <Text style={styles.broadcast}>BROADCAST</Text>
                )}
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 16,
  },
  empty: {
    textAlign: "center",
    marginTop: 32,
    fontSize: 16,
  },
  messageCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },
  body: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  time: {
    fontSize: 12,
  },
  broadcast: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FF9800",
    backgroundColor: "rgba(255,152,0,0.2)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
});
