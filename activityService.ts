import { db, auth } from "./firebaseConfig";
import { doc, updateDoc, increment } from "firebase/firestore";

// Set user as online
export async function setOnline() {
  const user = auth.currentUser;
  if (!user) return;

  await updateDoc(doc(db, "users", user.uid), {
    online: true,
    lastSeen: Date.now(),
    heat: increment(1),
  });
}

// Set user as offline
export async function setOffline() {
  const user = auth.currentUser;
  if (!user) return;

  await updateDoc(doc(db, "users", user.uid), {
    online: false,
    lastSeen: Date.now(),
  });
}
