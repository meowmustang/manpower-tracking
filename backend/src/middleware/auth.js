const jwt = require("jsonwebtoken");
const pool = require("../db");

/**
 * Verify JWT & load user
 */
async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "Authorization header missing" });
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "Token missing" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const userId = decoded.id || decoded.userId;
    if (!userId) {
      return res.status(401).json({ message: "Invalid token payload" });
    }

    const result = await pool.query(
      `SELECT id, role, is_active FROM users WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({ message: "User not found" });
    }

    if (result.rows[0].is_active !== true) {
      return res.status(403).json({ message: "User disabled" });
    }

    req.user = {
      id: result.rows[0].id,
      role: result.rows[0].role
    };

    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

/**
 * Admin-only middleware
 */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access only" });
  }
  next();
}

module.exports = {
  verifyToken,
  requireAdmin
};
