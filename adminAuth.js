const admin = require("firebase-admin");

admin.initializeApp();

/**
 * Check if admin has required role for operation
 * @param {string} adminId - Admin user ID
 * @param {string} requiredRole - Required role ('owner', 'superadmin', 'admin', 'moderator')
 * @throws {Error} If access denied
 */
exports.checkAdminRole = async (adminId, requiredRole = "admin") => {
  const db = admin.firestore();
  const snap = await db.collection("users").doc(adminId).get();
  
  if (!snap.exists) {
    throw new Error("Access denied: Admin user not found");
  }

  const role = snap.data().role;

  // Role hierarchy: owner > superadmin > admin > moderator > user
  const roleHierarchy = {
    owner: 5,
    superadmin: 4,
    admin: 3,
    moderator: 2,
    user: 1,
  };

  const adminLevel = roleHierarchy[role] || 0;
  const requiredLevel = roleHierarchy[requiredRole] || 0;

  if (adminLevel < requiredLevel) {
    throw new Error(`Access denied: ${role} cannot perform this action (requires ${requiredRole})`);
  }

  return role;
};

/**
 * Log admin action to audit log
 */
exports.logAdminAction = async (adminId, action, targetUserId, details) => {
  const db = admin.firestore();
  await db.collection("auditLogs").add({
    adminId,
    action,
    targetUserId,
    details,
    timestamp: Date.now(),
  });
};
