const express = require("express");
const router = express.Router();
const pool = require("../db");
const { verifyToken, requireAdmin } = require("../middleware/auth");

/**
 * CREATE ORL STAFF (admin only)
 */
router.post(
  "/orl",
  verifyToken,
  requireAdmin,
  async (req, res) => {
    const { name, phone, emp_id, department } = req.body;

    if (!name || !phone || !emp_id || !department) {
      return res.status(400).json({
        message: "All ORL fields are required"
      });
    }

    try {
      const result = await pool.query(
        `INSERT INTO users
         (name, phone, emp_id, department, role, is_active)
         VALUES ($1, $2, $3, $4, 'orl', true)
         RETURNING id`,
        [name, phone, emp_id, department]
      );

      res.json({
        message: "ORL staff created",
        orl_id: result.rows[0].id
      });

    } catch (err) {
      if (err.code === "23505") {
        return res.status(409).json({ message: "ORL already exists" });
      }
      res.status(500).json({ error: err.message });
    }
  }
);

/**
 * GET all ORL staff with assigned vendors
 */
router.get(
  "/orl",
  verifyToken,
  requireAdmin,
  async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT
          u.id,
          u.name,
          u.phone,
          u.department,
          COALESCE(
            ARRAY_AGG(ov.vendor) FILTER (WHERE ov.vendor IS NOT NULL),
            '{}'
          ) AS vendors
        FROM users u
        LEFT JOIN orl_vendor_access ov
          ON ov.orl_id = u.id
        WHERE u.role = 'orl'
        GROUP BY u.id
        ORDER BY u.name
      `);

      res.json(result.rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

/**
 * ASSIGN vendors to ORL staff
 */
router.post(
  "/orl/assign-vendors",
  verifyToken,
  requireAdmin,
  async (req, res) => {
    const { orl_id, vendors } = req.body;

    if (!orl_id || !Array.isArray(vendors)) {
      return res.status(400).json({
        message: "orl_id and vendors[] required"
      });
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      // Validate ORL
      const orlCheck = await client.query(
        `SELECT id FROM users WHERE id = $1 AND role = 'orl'`,
        [orl_id]
      );

      if (orlCheck.rows.length === 0) {
        return res.status(404).json({ message: "ORL staff not found" });
      }

      // Remove old vendors
      await client.query(
        `DELETE FROM orl_vendor_access WHERE orl_id = $1`,
        [orl_id]
      );

      // Add new vendors
      for (const vendor of vendors) {
        await client.query(
          `INSERT INTO orl_vendor_access (orl_id, vendor)
           VALUES ($1, $2)`,
          [orl_id, vendor]
        );
      }

      await client.query("COMMIT");

      res.json({ message: "Vendors assigned successfully" });

    } catch (err) {
      await client.query("ROLLBACK");
      res.status(500).json({ error: err.message });
    } finally {
      client.release();
    }
  }
);

module.exports = router;
