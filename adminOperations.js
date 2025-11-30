const functions = require("firebase-functions");
const admin = require("firebase-admin");
const { checkAdminRole, logAdminAction } = require("./adminAuth");

admin.initializeApp();

/**
 * Ban a user - requires admin role
 */
exports.banUserCallable = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "User must be authenticated");
  }

  const { targetUserId } = data;
  if (!targetUserId) {
    throw new functions.https.HttpsError("invalid-argument", "targetUserId is required");
  }

  // Check role
  await checkAdminRole(context.auth.uid, "admin");

  const db = admin.firestore();
  const targetSnap = await db.collection("users").doc(targetUserId).get();
  if (targetSnap.data().role === "owner") {
    throw new functions.https.HttpsError("permission-denied", "Cannot modify owner account.");
  }

  await db.collection("users").doc(targetUserId).update({ banned: true });
  await logAdminAction(context.auth.uid, "ban", targetUserId, { reason: "Admin manual ban" });

  return { success: true, message: "User banned" };
});

/**
 * Unban a user - requires admin role
 */
exports.unbanUserCallable = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "User must be authenticated");
  }

  const { targetUserId } = data;
  if (!targetUserId) {
    throw new functions.https.HttpsError("invalid-argument", "targetUserId is required");
  }

  // Check role
  await checkAdminRole(context.auth.uid, "admin");

  const db = admin.firestore();
  const targetSnap = await db.collection("users").doc(targetUserId).get();
  if (targetSnap.data().role === "owner") {
    throw new functions.https.HttpsError("permission-denied", "Cannot modify owner account.");
  }

  await db.collection("users").doc(targetUserId).update({ banned: false });
  await logAdminAction(context.auth.uid, "unban", targetUserId, {});

  return { success: true, message: "User unbanned" };
});

/**
 * Delete a user - requires superadmin role
 */
exports.deleteUserCallable = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "User must be authenticated");
  }

  const { targetUserId } = data;
  if (!targetUserId) {
    throw new functions.https.HttpsError("invalid-argument", "targetUserId is required");
  }

  // Check role - delete requires superadmin
  await checkAdminRole(context.auth.uid, "superadmin");

  const db = admin.firestore();
  const targetSnap = await db.collection("users").doc(targetUserId).get();
  if (targetSnap.data().role === "owner") {
    throw new functions.https.HttpsError("permission-denied", "Cannot modify owner account.");
  }

  await db.collection("users").doc(targetUserId).delete();
  await logAdminAction(context.auth.uid, "deleteUser", targetUserId, {});

  return { success: true, message: "User deleted" };
});

/**
 * Change user role - requires owner role
 */
exports.changeUserRoleCallable = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "User must be authenticated");
  }

  const { targetUserId, newRole } = data;
  if (!targetUserId || !newRole) {
    throw new functions.https.HttpsError("invalid-argument", "targetUserId and newRole are required");
  }

  // Check role - role assignment requires owner
  await checkAdminRole(context.auth.uid, "owner");

  const db = admin.firestore();
  const targetSnap = await db.collection("users").doc(targetUserId).get();
  if (targetSnap.data().role === "owner") {
    throw new functions.https.HttpsError("permission-denied", "Cannot modify owner account.");
  }

  await db.collection("users").doc(targetUserId).update({ role: newRole });
  await logAdminAction(context.auth.uid, "changeRole", targetUserId, { newRole });

  return { success: true, message: `User role changed to ${newRole}` };
});
