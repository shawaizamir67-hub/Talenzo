import { db, auth } from "./firebaseConfig";
import { collection, addDoc, getDocs, updateDoc, doc } from "firebase/firestore";

export async function sendAdminMessage(userId: string, title: string, body: string) {
  const admin = auth.currentUser;
  if (!admin) return;

  await addDoc(collection(db, "adminMessages", userId, "messages"), {
    title,
    body,
    timestamp: Date.now(),
    adminId: admin.uid,
    read: false,
    broadcast: false,
  });
}

export async function getAdminMessages(userId: string) {
  const snap = await getDocs(collection(db, "adminMessages", userId, "messages"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function markMessageAsRead(userId: string, msgId: string) {
  await updateDoc(doc(db, "adminMessages", userId, "messages", msgId), {
    read: true,
  });
}

export async function broadcastMessage(title: string, body: string, allUsers: string[]) {
  const admin = auth.currentUser;

  allUsers.forEach(async (uid) => {
    await addDoc(collection(db, "adminMessages", uid, "messages"), {
      title,
      body,
      timestamp: Date.now(),
      adminId: admin?.uid,
      read: false,
      broadcast: true,
    });
  });
}
