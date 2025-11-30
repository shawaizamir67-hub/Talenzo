const admin = require("firebase-admin");
const rules = require("./violationRules");

admin.initializeApp();

exports.applyPunishment = async (userId, violationType, riskToAdd) => {
  const db = admin.firestore();

  const userRef = db.collection("users").doc(userId);
  const userSnap = await userRef.get();
  const user = userSnap.data();

  const newRisk = (user.riskScore || 0) + riskToAdd;

  let strikes = user.strikes || 0;
  let action = "none";

  // 1 — If risk crosses threshold, add strike
  if (newRisk >= rules.STRIKE_THRESHOLD) {
    strikes += 1;
  }

  // Determine punishment
  if (strikes >= rules.PERMA_BAN_STRIKES) {
    action = "permaBan";
  } else if (strikes >= rules.TEMP_BAN_STRIKES) {
    action = "tempBan";
  } else if (riskToAdd > 0) {
    action = "warn";
  }

  // Apply punishments in Firestore
  await userRef.update({
    riskScore: newRisk,
    lastRiskUpdate: Date.now(),
    strikes,
    banned: action === "permaBan",
    tempBanEnd:
      action === "tempBan"
        ? Date.now() + rules.TEMP_BAN_DURATION
        : null,
  });

  // Log safety action
  await db.collection("safetyActions").add({
    userId,
    type: violationType,
    riskAdded: riskToAdd,
    totalRisk: newRisk,
    strikes,
    action,
    timestamp: Date.now(),
  });

  // Log to audit logs for automated actions
  if (action !== "none") {
    await db.collection("auditLogs").add({
      adminId: "SYSTEM",
      action: action === "tempBan" ? "autoBan" : action === "permaBan" ? "autoBan" : "autoWarn",
      targetUserId: userId,
      details: {
        violationType,
        riskAdded: riskToAdd,
        totalRisk: newRisk,
        strikes,
      },
      timestamp: Date.now(),
    });
  }

  // Send admin warning message automatically
  if (action === "warn") {
    await db
      .collection("adminMessages")
      .doc(userId)
      .collection("messages")
      .add({
        title: "⚠ Warning",
        body:
          "Your recent activity violated community guidelines. Continued violations will result in suspension.",
        timestamp: Date.now(),
        adminId: "SYSTEM",
      });
  }

  // Automatic ban notifications
  if (action === "tempBan") {
    await db
      .collection("adminMessages")
      .doc(userId)
      .collection("messages")
      .add({
        title: "⛔ Temporary Ban",
        body:
          "Your account has been suspended for 48 hours due to repeated violations.",
        timestamp: Date.now(),
        adminId: "SYSTEM",
      });
  }

  if (action === "permaBan") {
    await db
      .collection("adminMessages")
      .doc(userId)
      .collection("messages")
      .add({
        title: "🚫 Permanent Ban",
        body:
          "Your account has been permanently banned for multiple severe violations.",
        timestamp: Date.now(),
        adminId: "SYSTEM",
      });
  }
};
