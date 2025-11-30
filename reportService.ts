import { db, auth } from "./firebaseConfig";
import {
  collection,
  addDoc,
  doc,
  setDoc,
  getDoc,
} from "firebase/firestore";

export async function reportUser(targetId: string, reason: string) {
  const user = auth.currentUser;
  if (!user) return;

  await addDoc(
    collection(db, "reports", targetId, "userReports"),
    {
      reporterId: user.uid,
      reason,
      timestamp: new Date(),
    }
  );
}

export async function banUser(targetId: string) {
  await setDoc(doc(db, "bannedUsers", targetId), { banned: true });
}

export async function unbanUser(targetId: string) {
  await setDoc(doc(db, "bannedUsers", targetId), { banned: false });
}

export async function isBanned(uid: string) {
  const snap = await getDoc(doc(db, "bannedUsers", uid));
  return snap.exists() && snap.data().banned === true;
}
