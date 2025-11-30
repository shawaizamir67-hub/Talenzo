import { db, auth } from "./firebaseConfig";
import {
  doc,
  setDoc,
  collection,
  getDocs,
  updateDoc,
} from "firebase/firestore";

export async function submitRating(targetId: string, value: number) {
  const user = auth.currentUser;
  if (!user) return;

  // 1. Save rating for this target user
  await setDoc(
    doc(db, "ratings", targetId, "userRatings", user.uid),
    {
      value,
      timestamp: Date.now(),
    }
  );

  // 2. Recalculate average
  const snap = await getDocs(collection(db, "ratings", targetId, "userRatings"));

  let total = 0;
  let count = 0;

  snap.forEach((docx) => {
    total += docx.data().value;
    count++;
  });

  const average = total / count;

  // 3. Update target user's main profile
  await updateDoc(doc(db, "users", targetId), {
    ratingAverage: average,
    ratingCount: count,
  });

  return { average, count };
}
