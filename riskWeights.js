module.exports = {
  IMAGE_SEVERE: 35,   // nudity, weapons, drugs
  IMAGE_MODERATE: 20, // risky content
  TEXT_SEVERE: 15,    // hate, threats
  TEXT_MILD: 8,       // insults, harassment
  MONEY_REQUEST: 10,  // forbidden in your app
  SPAM: 5,
  MULTI_ACCOUNT: 12,  // if added later
  LOCATION_JUMP: 10,  // if added later

  // thresholds
  REVIEW_THRESHOLD: 60,
  INTERVENTION_THRESHOLD: 75,
  AUTO_BAN_THRESHOLD: 90,

  // decay rate: 1 point every 12 hours
  DECAY_RATE: 1,
  DECAY_INTERVAL: 12 * 60 * 60 * 1000,
};
