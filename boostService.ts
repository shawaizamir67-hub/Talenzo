import { db, auth } from "./firebaseConfig";
import { doc, updateDoc, getDoc } from "firebase/firestore";
import { showRewardedAd } from "../utils/adsService";
import { buyProduct } from "./purchaseService";

export async function getBoostStatus() {
  const user = auth.currentUser;
  if (!user) return null;

  const snap = await getDoc(doc(db, "users", user.uid));
  return snap.data();
}

export async function applyFreeBoost() {
  const user = auth.currentUser;
  if (!user) return;

  // Watch rewarded ad first
  await showRewardedAd();

  // 30 minute boost
  const boostTime = Date.now() + 30 * 60 * 1000;

  await updateDoc(doc(db, "users", user.uid), {
    boostUntil: boostTime,
  });

  return boostTime;
}

export async function applySuperBoost() {
  const user = auth.currentUser;
  if (!user) return;

  // Charge $1.99
  await buyProduct();

  // 24 hour boost
  const boostTime = Date.now() + 24 * 60 * 60 * 1000;

  await updateDoc(doc(db, "users", user.uid), {
    superBoostUntil: boostTime,
  });

  return boostTime;
}

export function isBoostActive(userData: any) {
  const now = Date.now();
  return userData.boostUntil > now || userData.superBoostUntil > now;
}

export function getBoostExpiry(userData: any) {
  return Math.max(userData.boostUntil, userData.superBoostUntil);
}
