const admin = require("firebase-admin");
const weights = require("./riskWeights");

admin.initializeApp();

exports.updateRisk = async (userId, riskAdd, details) => {
  const db = admin.firestore();
  const userRef = db.collection("users").doc(userId);
  const userSnap = await userRef.get();

  const u = userSnap.data();

  let risk = u.riskScore || 0;

  // Apply decay (risk slowly decreases over time)
  if (u.lastRiskUpdate) {
    const timePassed = Date.now() - u.lastRiskUpdate;
    const decaySteps = Math.floor(timePassed / weights.DECAY_INTERVAL);
    risk = Math.max(0, risk - decaySteps * weights.DECAY_RATE);
  }

  // Add new risk
  risk = Math.min(100, risk + riskAdd);

  // Save to user
  await userRef.update({
    riskScore: risk,
    lastRiskUpdate: Date.now(),
  });

  // Log to risk history
  await db.collection("riskHistory").add({
    userId,
    change: riskAdd,
    newRisk: risk,
    details,
    timestamp: Date.now(),
  });

  // Flag for admin review
  if (risk >= weights.REVIEW_THRESHOLD && risk < weights.INTERVENTION_THRESHOLD) {
    await db.collection("adminReviewQueue").add({
      userId,
      risk,
      reason: "High Risk Score",
      timestamp: Date.now(),
    });
  }

  // Auto intervention (warning or temp-ban)
  if (risk >= weights.INTERVENTION_THRESHOLD && risk < weights.AUTO_BAN_THRESHOLD) {
    await db.collection("adminMessages")
      .doc(userId)
      .collection("messages")
      .add({
        title: "⚠ Warning: Account Behavior",
        body: "Your activity is under review. Continued violations may lead to suspension.",
        timestamp: Date.now(),
        adminId: "SYSTEM",
      });
  }

  // Auto ban
  if (risk >= weights.AUTO_BAN_THRESHOLD) {
    await userRef.update({ banned: true });

    await db.collection("adminMessages")
      .doc(userId)
      .collection("messages")
      .add({
        title: "⛔ Account Banned",
        body: "Your account has been automatically banned due to severe repeated violations.",
        timestamp: Date.now(),
        adminId: "SYSTEM",
      });
  }

  // Write audit log
  await db.collection("auditLogs").add({
    adminId: "SYSTEM",
    action: "riskUpdate",
    targetUserId: userId,
    details: { riskAdd, risk },
    timestamp: Date.now(),
  });
};
