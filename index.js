const functions = require("firebase-functions");

// Image Moderation
exports.moderateImage = require("./moderateImage").moderateImage;
exports.onImageUpload = functions.storage.object().onFinalize(exports.moderateImage);

// Text Moderation
exports.moderateText = functions.firestore
  .document("chats/{chatId}/messages/{messageId}")
  .onCreate(require("./moderateText").moderateMessage);

// Role-based Admin Operations (with access control)
exports.banUserCallable = require("./adminOperations").banUserCallable;
exports.unbanUserCallable = require("./adminOperations").unbanUserCallable;
exports.deleteUserCallable = require("./adminOperations").deleteUserCallable;
exports.changeUserRoleCallable = require("./adminOperations").changeUserRoleCallable;

// System Settings (owner only)
exports.getSystemSettingsCallable = require("./systemSettings").getSystemSettingsCallable;
exports.updateSystemSettingsCallable = require("./systemSettings").updateSystemSettingsCallable;
