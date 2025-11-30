import { db, auth } from "./firebaseConfig";
import { doc, getDoc } from "firebase/firestore";

export async function getRole() {
  const uid = auth.currentUser?.uid;
  if (!uid) return null;

  const snap = await getDoc(doc(db, "users", uid));
  const data: any = snap.data();

  return data.role || "user";
}

export async function requireRole(roleList: string[]) {
  const role = await getRole();
  return roleList.includes(role);
}
