import { db, auth, storage } from "./firebaseConfig";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  doc,
  setDoc,
  getDoc,
  getDocs,
  where,
} from "firebase/firestore";
import {
  ref,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";
import { sendPush } from "../notifications/sendPush";

export async function uploadAudio(uri: string): Promise<string> {
  const response = await fetch(uri);
  const blob = await response.blob();

  const fileName = `audioMessages/${Date.now()}_${Math.random()}.m4a`;
  const audioRef = ref(storage, fileName);

  await uploadBytes(audioRef, blob);

  return await getDownloadURL(audioRef);
}

export async function getUserPushToken(userId: string) {
  const snap = await getDoc(doc(db, "users", userId));
  if (snap.exists()) {
    return snap.data().pushToken;
  }
  return null;
}

async function sendPushNotificationToUser(otherUserId: string, title: string, body: string) {
  const snapshot = await getDoc(doc(db, "users", otherUserId));
  const otherUser = snapshot.data();

  if (otherUser?.pushToken) {
    await sendPush(otherUser.pushToken, title, body);
  }
}

export const sendTextMessage = async (
  chatId: string,
  text: string,
  otherUserId?: string,
  audioUrl: string = "",
  audioDuration: number = 0
) => {
  const user = auth.currentUser;
  if (!user) return;

  const messageData: any = {
    type: audioUrl ? "audio" : "text",
    senderId: user.uid,
    receiverId: otherUserId,
    createdAt: serverTimestamp(),
    sent: true,
    delivered: false,
    seen: false,
    reactions: {},
  };

  if (audioUrl) {
    messageData.audioUrl = audioUrl;
    messageData.audioDuration = audioDuration;
    messageData.text = "";
  } else {
    messageData.text = text;
  }

  await addDoc(collection(db, "chats", chatId, "messages"), messageData);

  if (otherUserId) {
    const notificationText = audioUrl ? "You received a voice message on Talenzo" : "You received a new message on Talenzo";
    await sendPushNotificationToUser(otherUserId, "New Message", notificationText);
  }
};

export const sendImageMessage = async (chatId: string, uri: string, otherUserId?: string) => {
  const user = auth.currentUser;
  if (!user) return;

  const storageRef = ref(storage, `chatImages/${chatId}/${Date.now()}.jpg`);
  const img = await fetch(uri);
  const bytes = await img.blob();

  await uploadBytes(storageRef, bytes);
  const url = await getDownloadURL(storageRef);

  await addDoc(collection(db, "chats", chatId, "messages"), {
    type: "image",
    imageUrl: url,
    senderId: user.uid,
    receiverId: otherUserId,
    createdAt: serverTimestamp(),
    sent: true,
    delivered: false,
    seen: false,
    reactions: {},
  });

  if (otherUserId) {
    await sendPushNotificationToUser(otherUserId, "New Message", "You received a new message on Talenzo");
  }
};

export const sendAudioMessage = async (chatId: string, audioUrl: string, duration: number, otherUserId?: string) => {
  const user = auth.currentUser;
  if (!user) return;

  await addDoc(collection(db, "chats", chatId, "messages"), {
    type: "audio",
    audioUrl,
    audioDuration: duration,
    text: "",
    senderId: user.uid,
    receiverId: otherUserId,
    createdAt: serverTimestamp(),
    sent: true,
    delivered: false,
    seen: false,
    reactions: {},
  });

  if (otherUserId) {
    await sendPushNotificationToUser(otherUserId, "New Message", "You received a voice message on Talenzo");
  }
};

export const listenToMessages = (chatId: string, callback: (messages: any[]) => void) => {
  const q = query(
    collection(db, "chats", chatId, "messages"),
    orderBy("createdAt", "asc")
  );

  return onSnapshot(q, (snapshot) => {
    const msgs = snapshot.docs.map((docx) => ({
      id: docx.id,
      ...docx.data(),
    }));

    callback(msgs);
  });
};

export async function setTyping(chatId: string, isTyping: boolean) {
  const user = auth.currentUser;
  if (!user) return;

  await setDoc(
    doc(db, "chats", chatId, "typing", user.uid),
    { typing: isTyping },
    { merge: true }
  );
}

export function listenTyping(chatId: string, otherId: string, callback: (typing: boolean) => void) {
  const typingDoc = doc(db, "chats", chatId, "typing", otherId);

  return onSnapshot(typingDoc, (snap) => {
    callback(snap.exists() && snap.data().typing);
  });
}

export async function markDelivered(chatId: string) {
  const user = auth.currentUser;
  if (!user) return;

  const messagesRef = collection(db, "chats", chatId, "messages");
  const q = query(
    messagesRef,
    where("receiverId", "==", user.uid),
    where("delivered", "==", false)
  );

  const snap = await getDocs(q);
  snap.forEach(async (docx) => {
    await updateDoc(doc(db, "chats", chatId, "messages", docx.id), {
      delivered: true,
    }).catch(() => {});
  });
}

export async function markSeen(chatId: string) {
  const user = auth.currentUser;
  if (!user) return;

  const q = query(
    collection(db, "chats", chatId, "messages"),
    where("receiverId", "==", user.uid),
    where("seen", "==", false)
  );

  const snap = await getDocs(q);
  snap.forEach(async (docx) => {
    await updateDoc(doc(db, "chats", chatId, "messages", docx.id), {
      seen: true,
    }).catch(() => {});
  });
}

export async function setUserOnline(userId: string) {
  await setDoc(
    doc(db, "onlineStatus", userId),
    { 
      online: true,
      lastSeen: serverTimestamp(),
    }
  );
}

export async function setUserOffline(userId: string) {
  await setDoc(
    doc(db, "onlineStatus", userId),
    { 
      online: false,
      lastSeen: serverTimestamp(),
    }
  );
}

export async function getUserOnlineStatus(userId: string) {
  const snap = await getDoc(doc(db, "onlineStatus", userId));
  if (snap.exists()) {
    return snap.data();
  }
  return { online: false, lastSeen: null };
}

export function listenToUserOnlineStatus(userId: string, callback: (status: any) => void) {
  return onSnapshot(doc(db, "onlineStatus", userId), (snap) => {
    if (snap.exists()) {
      callback(snap.data());
    } else {
      callback({ online: false, lastSeen: null });
    }
  });
}
