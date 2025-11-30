import { db, auth } from "./firebaseConfig";
import { collection, getDocs, updateDoc, doc } from "firebase/firestore";
import { getDistance } from "../utils/distance";
import { sendPush } from "../notifications/sendPush";
import { navigate } from "../navigation/RootNavigation";

export async function findMatches() {
  const user = auth.currentUser;
  if (!user) return [];

  const usersRef = collection(db, "users");
  const snapshot = await getDocs(usersRef);

  const currentUserDoc = snapshot.docs.find((d) => d.id === user.uid);
  if (!currentUserDoc) return [];

  const me = currentUserDoc.data();

  const myGive = me.giveSkills || [];
  const myNeed = me.needSkills || [];
  const myRadius = me.radius || 10;

  const matches: any[] = [];

  for (const docSnap of snapshot.docs) {
    if (docSnap.id === user.uid) continue;

    const u = docSnap.data();

    // Skip if current user has blocked this user
    if (me.blockedList?.includes(u.uid)) continue;

    // Skip if this user has blocked the current user
    if (u.blockedList?.includes(user.uid)) continue;

    const theirGive = u.giveSkills || [];
    const theirNeed = u.needSkills || [];

    // Calculate radius match (in km)
    const dist = getDistance(me.location, u.location);
    if (dist > myRadius) continue;

    // Matching score:
    // 50% = they give what you need
    // 50% = they need what you give

    const overlap1 = myNeed.filter((x: string) => theirGive.includes(x));
    const overlap2 = myGive.filter((x: string) => theirNeed.includes(x));

    const now = Date.now();
    let boostBonus = 0;
    let ratingBonus = 0;

    if (u.boostUntil > now) boostBonus = 100;         // free boost
    if (u.superBoostUntil > now) boostBonus = 250;    // super boost

    if (u.ratingAverage >= 4.5) ratingBonus = 40;
    else if (u.ratingAverage >= 4.0) ratingBonus = 25;
    else if (u.ratingAverage >= 3.5) ratingBonus = 10;

    const score =
      overlap1.length * 50 +
      overlap2.length * 50 +
      (u.heat ? Math.min(u.heat / 5000000, 20) : 0) +
      ratingBonus +
      boostBonus;

    if (overlap1.length > 0 || overlap2.length > 0) {
      let isNewMatch = false;

      // Notify if NEW match (first time) - check if THEY have notified about US
      if (!u.notifiedMatches || !u.notifiedMatches.includes(user.uid)) {
        isNewMatch = true;

        if (u.pushToken) {
          sendPush(
            u.pushToken,
            "New Match Found!",
            "Someone matches your talents on Talenzo",
            {
              type: "match",
              userId: user.uid,
              userName: me.name || "New User",
              photoUrl: me.photoUrl,
            }
          );
        }

        // Save as notified on THEIR side
        await updateDoc(doc(db, "users", docSnap.id), {
          notifiedMatches: [...(u.notifiedMatches || []), user.uid],
        });

        // Show popup for new match
        if (user.uid === auth.currentUser?.uid) {
          navigate("MatchPopup", {
            matchUser: {
              id: docSnap.id,
              name: u.name,
              photoUrl: u.photoUrl,
            },
          });
        }
      }

      matches.push({
        id: docSnap.id,
        name: u.name || "User",
        photoUrl: u.photoUrl,
        bio: u.bio,
        give: theirGive,
        need: theirNeed,
        distance: dist,
        score,
        isNewMatch,
      });
    }
  }

  // Sort by best match
  matches.sort((a, b) => b.score - a.score);

  return matches;
}
