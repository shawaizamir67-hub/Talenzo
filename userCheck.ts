import { db, auth } from "./firebaseConfig";
import { doc, getDoc } from "firebase/firestore";

export async function checkBanStatus() {
  const user = auth.currentUser;
  if (!user) return { banned: false, temp: false };

  const snap = await getDoc(doc(db, "users", user.uid));
  const u: any = snap.data();

  if (u?.banned) return { banned: true };

  if (u?.tempBanEnd && u.tempBanEnd > Date.now()) {
    return { temp: true, until: u.tempBanEnd };
  }

  return { banned: false, temp: false };
}
