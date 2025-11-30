import { db, auth } from "./firebaseConfig";
import { doc, getDoc, setDoc } from "firebase/firestore";

export async function submitVerification(
  name: string,
  email: string,
  profileUrl: string,
  idUrl: string
) {
  const user = auth.currentUser;
  if (!user) return;

  await setDoc(doc(db, "verificationRequests", user.uid), {
    name,
    email,
    photoUrl: profileUrl,
    idImageUrl: idUrl,
    status: "pending",
    timestamp: Date.now(),
  });
}

export async function getVerificationStatus() {
  const user = auth.currentUser;
  if (!user) return { verified: false, status: "none" };

  const userSnap = await getDoc(doc(db, "users", user.uid));
  const userData: any = userSnap.data();

  if (userData?.verified) return { verified: true, status: "approved" };

  const verSnap = await getDoc(doc(db, "verificationRequests", user.uid));
  const verData: any = verSnap.data();

  if (verData?.status === "pending") return { verified: false, status: "pending" };

  return { verified: false, status: "none" };
}
