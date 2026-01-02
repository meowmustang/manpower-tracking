const express = require('express');
const router = express.Router();
const pool = require('../db');
const { verifyToken, requireAdmin } = require("../middleware/auth");
const allowRoles = require('../middleware/roles');

router.post('/scan',
  verifyToken,
  allowRoles(['labour', 'supervisor', 'orl']),
  async (req, res) => {

    const { room_id, action } = req.body;
    const { id: user_id, role } = req.user;

    if (!room_id || !action) {
      return res.status(400).json({ message: 'Missing data' });
    }

    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      /* 1️⃣ Validate room from QR */
      const roomRes = await client.query(
        `SELECT floor FROM rooms WHERE room_id = $1`,
        [room_id]
      );

      if (roomRes.rows.length === 0) {
        return res.status(400).json({
          message: 'Invalid room QR'
        });
      }

      const floor = roomRes.rows[0].floor;

      /* 2️⃣ Get user vendor */
      const userRes = await client.query(
        `SELECT vendor FROM users WHERE id = $1`,
        [user_id]
      );
      const vendor = userRes.rows[0].vendor;

      /* 3️⃣ Find open visit */
      const openVisit = await client.query(
        `SELECT * FROM visit_logs
         WHERE user_id = $1
           AND room_id = $2
           AND visit_date = CURRENT_DATE
           AND status = 'OPEN'
         LIMIT 1`,
        [user_id, room_id]
      );

      /* CHECK-IN */
      if (action === 'checkin') {
        if (openVisit.rows.length > 0) {
          return res.status(409).json({
            message: 'Already checked in. Please check out first.'
          });
        }

        await client.query(
          `INSERT INTO visit_logs
           (user_id, role, vendor, room_id, floor,
            visit_date, check_in_time, status)
           VALUES ($1, $2, $3, $4, $5, CURRENT_DATE, NOW(), 'OPEN')`,
          [user_id, role, vendor, room_id, floor]
        );

        await client.query('COMMIT');
        return res.json({ message: 'Check-in successful' });
      }

      /* CHECK-OUT */
      if (action === 'checkout') {
        if (openVisit.rows.length === 0) {
          return res.status(409).json({
            message: 'No active check-in found'
          });
        }

        const visitId = openVisit.rows[0].id;

        await client.query(
          `UPDATE visit_logs
           SET check_out_time = NOW(),
               status = 'CLOSED',
               duration_minutes =
                 FLOOR(EXTRACT(EPOCH FROM (NOW() - check_in_time)) / 60)
           WHERE id = $1`,
          [visitId]
        );

        await client.query('COMMIT');
        return res.json({ message: 'Check-out successful' });
      }

      res.status(400).json({ message: 'Invalid action' });

    } catch (err) {
      await client.query('ROLLBACK');
      res.status(500).json({ error: err.message });
    } finally {
      client.release();
    }
});

module.exports = router;
