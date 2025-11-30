import { db, auth } from "./firebaseConfig";
import {
  doc,
  getDoc,
  updateDoc,
  setDoc,
} from "firebase/firestore";

export async function saveSkills(type: "give" | "need", skills: string[]) {
  const user = auth.currentUser;
  if (!user) return;

  const ref = doc(db, "users", user.uid);

  await updateDoc(ref, {
    [type === "give" ? "giveSkills" : "needSkills"]: skills,
  });
}

export async function loadSkills(type: "give" | "need") {
  const user = auth.currentUser;
  if (!user) return [];

  const ref = doc(db, "users", user.uid);
  const snapshot = await getDoc(ref);

  if (!snapshot.exists()) return [];

  const data = snapshot.data();

  return type === "give" ? data.giveSkills || [] : data.needSkills || [];
}

export async function saveRadius(newRadius: number) {
  const user = auth.currentUser;
  if (!user) return;

  const ref = doc(db, "users", user.uid);
  await updateDoc(ref, {
    radius: newRadius,
  });
}

export async function loadRadius() {
  const user = auth.currentUser;
  if (!user) return 10;

  const ref = doc(db, "users", user.uid);
  const snapshot = await getDoc(ref);
  return snapshot.exists() ? snapshot.data().radius || 10 : 10;
}
