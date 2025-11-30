import { db, auth } from "./firebaseConfig";
import { doc, updateDoc, getDoc } from "firebase/firestore";

export async function toggleReaction(chatId: string, messageId: string, emoji: string) {
  const user = auth.currentUser;
  if (!user) return;

  const ref = doc(db, "chats", chatId, "messages", messageId);
  const snap = await getDoc(ref);
  const data: any = snap.data();

  if (!data) return;

  const reactions = data.reactions || {};

  // If user already reacted with this emoji → remove
  if (reactions[user.uid] === emoji) {
    reactions[user.uid] = null;
  } else {
    reactions[user.uid] = emoji;
  }

  await updateDoc(ref, {
    reactions,
  });
}
