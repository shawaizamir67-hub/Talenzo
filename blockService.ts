import { db, auth } from "./firebaseConfig";
import {
  doc,
  setDoc,
  deleteDoc,
  getDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";

export async function blockUser(targetId: string) {
  const user = auth.currentUser;
  if (!user) return;

  // 1. Add to subcollection
  await setDoc(
    doc(db, "blocked", user.uid, "blockedUsers", targetId),
    { blocked: true }
  );

  // 2. Add to user profile list
  await updateDoc(doc(db, "users", user.uid), {
    blockedList: arrayUnion(targetId),
  });
}

export async function unblockUser(targetId: string) {
  const user = auth.currentUser;
  if (!user) return;

  await deleteDoc(
    doc(db, "blocked", user.uid, "blockedUsers", targetId)
  );

  await updateDoc(doc(db, "users", user.uid), {
    blockedList: arrayRemove(targetId),
  });
}

export async function isBlocked(targetId: string) {
  const user = auth.currentUser;
  if (!user) return false;

  const docRef = doc(db, "blocked", user.uid, "blockedUsers", targetId);
  const snap = await getDoc(docRef);

  return snap.exists();
}
