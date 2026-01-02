const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const pool = require('../db');

/**
 * LOGIN WITHOUT OTP
 * If name + phone exists → login
 */
router.post('/login', async (req, res) => {
  const { name, phone } = req.body;

  if (!name || !phone) {
    return res.status(400).json({
      message: 'Name and phone number are required'
    });
  }

  const result = await pool.query(
    `SELECT id, name, role
     FROM users
     WHERE phone = $1
       AND name = $2
       AND is_active = true`,
    [phone, name]
  );

  if (result.rows.length === 0) {
    return res.status(401).json({
      message: 'User not registered. Please contact admin.'
    });
  }

  const user = result.rows[0];

  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );

  res.json({
    token,
    role: user.role,
    name: user.name
  });
});

module.exports = router;
