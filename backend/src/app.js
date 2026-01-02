const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Backend is working');
});

/* DATABASE TEST ROUTE */
app.get('/db-test', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({
      status: 'Database connected',
      time: result.rows[0]
    });
  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});

const authRoutes = require('./routes/auth');
app.use('/auth', authRoutes);

const signupRoutes = require('./routes/signup');
app.use('/signup', signupRoutes);

const visitRoutes = require('./routes/visit');
app.use('/visit', visitRoutes);

const dashboardRoutes = require('./routes/dashboard');
app.use('/dashboard', dashboardRoutes);

const adminRoutes = require("./routes/admin");
app.use("/admin", adminRoutes);

const adminAuthRoutes = require("./routes/adminAuth");
app.use("/admin", adminAuthRoutes);

module.exports = app;
