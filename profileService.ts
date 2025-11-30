import { db, auth } from "./firebaseConfig";
import { doc, updateDoc, getDoc } from "firebase/firestore";

export async function saveProfile(profile: any) {
  const user = auth.currentUser;
  if (!user) return;

  const ref = doc(db, "users", user.uid);

  await updateDoc(ref, profile);
}

export async function loadProfile() {
  const user = auth.currentUser;
  if (!user) return null;

  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);

  if (snap.exists()) return snap.data();
  return null;
}

export async function loadUserById(uid: string) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);

  if (snap.exists()) return snap.data();
  return null;
}

export async function setPurchased() {
  const user = auth.currentUser;
  if (!user) return;

  await updateDoc(doc(db, "users", user.uid), {
    purchased: true,
  });
}
