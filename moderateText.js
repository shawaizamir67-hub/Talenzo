const admin = require("firebase-admin");
const weights = require("./riskWeights");
const { updateRisk } = require("./updateRisk");

admin.initializeApp();

const forbiddenWords = [
  "sex", "nude", "nudes", "horny", "send pic",
  "meet alone", "come over", "gun", "kill", "bomb",
  "rape", "terror", "suicide"
];

const moneyKeywords = ["cash", "pay", "dollar", "price"];

exports.moderateMessage = async (snapshot, context) => {
  const data = snapshot.data();
  const text = (data.text || "").toLowerCase();

  // Check for money requests
  if (moneyKeywords.some(keyword => text.includes(keyword))) {
    await updateRisk(data.senderId, weights.MONEY_REQUEST, {
      type: "moneyRequest",
      message: data.text,
    });
  }

  // Check for forbidden words
  let flagged = false;
  forbiddenWords.forEach((w) => {
    if (text.includes(w)) flagged = true;
  });

  if (flagged) {
    await snapshot.ref.delete();

    await admin.firestore().collection("safetyFlags").add({
      type: "text",
      userId: data.senderId,
      message: data.text,
      timestamp: Date.now(),
    });

    // Update risk score
    const hasSevere = forbiddenWords.slice(5).some(w => text.includes(w)); // hate/threats (gun, kill, bomb, rape, terror, suicide)
    const riskWeight = hasSevere ? weights.TEXT_SEVERE : weights.TEXT_MILD;
    await updateRisk(data.senderId, riskWeight, {
      type: "textViolation",
      description: "Toxic or harmful message",
    });
  }

  return null;
};
