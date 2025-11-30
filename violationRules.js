module.exports = {
  IMAGE_VIOLATION: 20,     // adds 20 risk
  TEXT_VIOLATION: 10,      // adds 10 risk
  SPAM_VIOLATION: 5,       // adds 5 risk
  STRIKE_THRESHOLD: 30,    // after 30 risk → 1 strike
  TEMP_BAN_STRIKES: 2,     // 2 strikes → temp ban
  PERMA_BAN_STRIKES: 4,    // 4 strikes → permanent ban
  TEMP_BAN_DURATION: 48 * 60 * 60 * 1000, // 48 hours
};
