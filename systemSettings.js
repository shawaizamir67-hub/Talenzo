const functions = require("firebase-functions");
const admin = require("firebase-admin");
const { checkAdminRole, logAdminAction } = require("./adminAuth");

admin.initializeApp();

// Default system settings
const DEFAULT_SETTINGS = {
  adsEnabled: true,
  adFrequency: 1,
  allowSignups: true,
  allowMessaging: true,
  allowUploads: true,
  killSwitch: false,
  maintenanceMode: false,
  maxTalentsFree: 3,
  maxTotalTalents: 10,
  riskReviewThreshold: 60,
  riskInterventionThreshold: 75,
  riskBanThreshold: 90,
  riskDecayRate: 1,
  riskDecayInterval: 43200000, // 12 hours in ms
};

/**
 * Get current system settings - requires admin role
 */
exports.getSystemSettingsCallable = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "User must be authenticated");
  }

  await checkAdminRole(context.auth.uid, "admin");

  const db = admin.firestore();
  const settingsSnap = await db.collection("global").doc("systemSettings").get();

  if (!settingsSnap.exists) {
    // Return defaults if not set
    return { success: true, settings: DEFAULT_SETTINGS };
  }

  return { success: true, settings: settingsSnap.data() };
});

/**
 * Update system settings - requires owner role
 */
exports.updateSystemSettingsCallable = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "User must be authenticated");
  }

  const { settings } = data;
  if (!settings || typeof settings !== "object") {
    throw new functions.https.HttpsError("invalid-argument", "settings object is required");
  }

  // Check role - settings update requires owner
  await checkAdminRole(context.auth.uid, "owner");

  const db = admin.firestore();
  await db.collection("global").doc("systemSettings").set(settings, { merge: true });
  await logAdminAction(context.auth.uid, "updateSystemSettings", "SYSTEM", { changedSettings: Object.keys(settings) });

  return { success: true, message: "System settings updated" };
});
