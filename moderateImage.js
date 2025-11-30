const vision = require("@google-cloud/vision");
const admin = require("firebase-admin");
const weights = require("./riskWeights");
const { updateRisk } = require("./updateRisk");

admin.initializeApp();

exports.moderateImage = async (object) => {
  const filePath = object.name;
  const bucket = admin.storage().bucket(object.bucket);
  const file = bucket.file(filePath);

  if (!filePath.includes("profileImages") &&
      !filePath.includes("talentImages")) return;

  const client = new vision.ImageAnnotatorClient();

  const [result] = await client.safeSearchDetection(
    `gs://${object.bucket}/${filePath}`
  );

  const safe = result.safeSearchAnnotation;

  const flags = {
    adult: safe.adult === "LIKELY" || safe.adult === "VERY_LIKELY",
    violence: safe.violence === "LIKELY" || safe.violence === "VERY_LIKELY",
    racy: safe.racy === "LIKELY" || safe.racy === "VERY_LIKELY",
  };

  if (flags.adult || flags.violence || flags.racy) {
    await file.delete();

    await admin.firestore().collection("safetyFlags").add({
      type: "image",
      filePath,
      userId: object.metadata.userId,
      timestamp: Date.now(),
      flags,
    });

    // Update risk score
    const riskWeight = (flags.adult || flags.violence) ? weights.IMAGE_SEVERE : weights.IMAGE_MODERATE;
    await updateRisk(object.metadata.userId, riskWeight, {
      type: "imageViolation",
      description: "Detected nudity or prohibited content",
      flags,
    });
  }

  return null;
};
