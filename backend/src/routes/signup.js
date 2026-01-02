const express = require("express");
const router = express.Router();
const pool = require("../db");
const jwt = require("jsonwebtoken");

/**
 * LABOUR SIGNUP (auto-login + auto-assign)
 */
router.post("/labour", async (req, res) => {
  const { name, phone, vendor } = req.body;

  if (!name || !phone || !vendor) {
    return res.status(400).json({ message: "Name, phone, vendor required" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1️⃣ Insert labour
    const labourResult = await client.query(
      `INSERT INTO users (name, phone, role, vendor, is_active)
       VALUES ($1, $2, 'labour', $3, true)
       RETURNING id, role`,
      [name, phone, vendor]
    );

    const labour = labourResult.rows[0];

    // 2️⃣ Auto-assign to supervisors of same vendor
    const supervisors = await client.query(
      `SELECT id FROM users
       WHERE role = 'supervisor' AND vendor = $1`,
      [vendor]
    );

    for (const sup of supervisors.rows) {
      await client.query(
        `INSERT INTO supervisor_labours (supervisor_id, labour_id)
         VALUES ($1, $2)
         ON CONFLICT DO NOTHING`,
        [sup.id, labour.id]
      );
    }

    await client.query("COMMIT");

    // 3️⃣ Generate JWT
    const token = jwt.sign(
      { id: labour.id, role: labour.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ token, role: labour.role });

  } catch (err) {
    await client.query("ROLLBACK");

    if (err.code === "23505") {
      return res.status(409).json({ message: "User already exists" });
    }

    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

/**
 * SUPERVISOR SIGNUP (auto-login + auto-assign)
 */
router.post("/supervisor", async (req, res) => {
  const { name, phone, vendor } = req.body;

  if (!name || !phone || !vendor) {
    return res.status(400).json({ message: "Name, phone, vendor required" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1️⃣ Insert supervisor
    const supervisorResult = await client.query(
      `INSERT INTO users (name, phone, role, vendor, is_active)
       VALUES ($1, $2, 'supervisor', $3, true)
       RETURNING id, role`,
      [name, phone, vendor]
    );

    const supervisor = supervisorResult.rows[0];

    // 2️⃣ Auto-assign all existing labours of same vendor
    const labours = await client.query(
      `SELECT id FROM users
       WHERE role = 'labour' AND vendor = $1`,
      [vendor]
    );

    for (const lab of labours.rows) {
      await client.query(
        `INSERT INTO supervisor_labours (supervisor_id, labour_id)
         VALUES ($1, $2)
         ON CONFLICT DO NOTHING`,
        [supervisor.id, lab.id]
      );
    }

    await client.query("COMMIT");

    // 3️⃣ Generate JWT (FIXED PAYLOAD)
    const token = jwt.sign(
      {
        userId: supervisor.id,   // ✅ FIX
        role: supervisor.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      role: supervisor.role
    });

  } catch (err) {
    await client.query("ROLLBACK");

    if (err.code === "23505") {
      return res.status(409).json({ message: "User already exists" });
    }

    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});


/**
 * ORL STAFF SIGNUP (NO AUTO-LOGIN)
 */
router.post("/orl", async (req, res) => {
  const { name, phone, emp_id, department } = req.body;

  if (!name || !phone || !emp_id || !department) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    await pool.query(
      `INSERT INTO users (name, phone, role, emp_id, department, is_active)
       VALUES ($1, $2, 'orl', $3, $4, true)`,
      [name, phone, emp_id, department]
    );

    res.json({ message: "ORL staff registered successfully" });

  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ message: "User already exists" });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
