import { db, auth } from "./firebaseConfig";
import { addDoc, collection } from "firebase/firestore";

export async function logAudit(action: string, targetUserId: string, details: any = {}) {
  const admin = auth.currentUser;

  await addDoc(collection(db, "auditLogs"), {
    adminId: admin?.uid || "SYSTEM",
    action,
    targetUserId,
    details,
    timestamp: Date.now(),
  });
}
