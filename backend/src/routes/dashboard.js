const express = require('express');
const router = express.Router();
const pool = require('../db');
const { verifyToken, requireAdmin } = require("../middleware/auth");
const allowRoles = require('../middleware/roles');

/**
 * SUPERVISOR DASHBOARD
 */
router.get(
  '/supervisor',
  verifyToken,
  allowRoles(['supervisor']),
  async (req, res) => {
    const supervisorId = req.user.id;

    try {
      /* 1️⃣ Total labours under supervisor */
      const totalLaboursRes = await pool.query(
        `SELECT COUNT(*) AS count
         FROM supervisor_labours
         WHERE supervisor_id = $1`,
        [supervisorId]
      );
      const totalLabours = Number(totalLaboursRes.rows[0].count);

      /* 2️⃣ Labours who worked today */
      const workedTodayRes = await pool.query(
        `SELECT COUNT(DISTINCT vl.user_id) AS count
         FROM visit_logs vl
         JOIN supervisor_labours sl
           ON sl.labour_id = vl.user_id
         WHERE sl.supervisor_id = $1
           AND vl.visit_date = CURRENT_DATE`,
        [supervisorId]
      );
      const workedToday = Number(workedTodayRes.rows[0].count);

      /* 3️⃣ Live floor-wise distribution */
      const floorWiseRes = await pool.query(
        `SELECT vl.floor, COUNT(*) AS count
         FROM visit_logs vl
         JOIN supervisor_labours sl
           ON sl.labour_id = vl.user_id
         WHERE sl.supervisor_id = $1
           AND vl.status = 'OPEN'
         GROUP BY vl.floor
         ORDER BY vl.floor`,
        [supervisorId]
      );

      const floorWiseDistribution = floorWiseRes.rows.map(r => ({
        floor: r.floor,
        count: Number(r.count)
      }));

      const currentlyWorking = floorWiseDistribution.reduce(
        (sum, f) => sum + f.count,
        0
      );

      /* 4️⃣ Today visit summary */
      const todaySummaryRes = await pool.query(
        `SELECT
           COUNT(*) AS total_visits,
           COUNT(DISTINCT user_id) AS unique_labours
         FROM visit_logs vl
         JOIN supervisor_labours sl
           ON sl.labour_id = vl.user_id
         WHERE sl.supervisor_id = $1
           AND vl.visit_date = CURRENT_DATE`,
        [supervisorId]
      );

      const todaySummary = {
        totalVisits: Number(todaySummaryRes.rows[0].total_visits),
        uniqueLabours: Number(todaySummaryRes.rows[0].unique_labours)
      };

      /* Final response */
      res.json({
        counts: {
          totalLabours,
          workedToday,
          currentlyWorking
        },
        liveFloorWise: floorWiseDistribution,
        todaySummary
      });

    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);


/**
 * ORL DASHBOARD (FIXED for orl_vendor_access)
 */
router.get(
  "/orl",
  verifyToken,
  allowRoles(["orl"]),
  async (req, res) => {
    const orlId = req.user.id;

    try {
      /* 1️⃣ Vendors assigned to ORL */
      const vendorsRes = await pool.query(
        `
        SELECT vendor
        FROM orl_vendor_access
        WHERE orl_id = $1
        `,
        [orlId]
      );

      const vendors = vendorsRes.rows.map(r => r.vendor);

      if (vendors.length === 0) {
        return res.json({
          summary: {
            totalVendors: 0,
            totalSupervisors: 0,
            totalLabours: 0,
            workedToday: 0,
            currentlyWorking: 0
          },
          vendors: []
        });
      }

      /* 2️⃣ Vendor-wise stats */
      const vendorStatsRes = await pool.query(
        `
        SELECT
          u.vendor,
          COUNT(DISTINCT CASE WHEN u.role = 'supervisor' THEN u.id END) AS supervisors,
          COUNT(DISTINCT CASE WHEN u.role = 'labour' THEN u.id END) AS labours,
          COUNT(DISTINCT CASE
            WHEN vl.visit_date = CURRENT_DATE THEN vl.user_id
          END) AS worked_today,
          COUNT(CASE
            WHEN vl.status = 'OPEN' THEN 1
          END) AS currently_working
        FROM users u
        LEFT JOIN visit_logs vl
          ON vl.user_id = u.id
        WHERE u.vendor = ANY($1)
        GROUP BY u.vendor
        ORDER BY u.vendor
        `,
        [vendors]
      );

      /* 3️⃣ Floor-wise live distribution */
      const floorWiseRes = await pool.query(
        `
        SELECT
          vl.vendor,
          vl.floor,
          COUNT(*) AS count
        FROM visit_logs vl
        WHERE vl.vendor = ANY($1)
          AND vl.status = 'OPEN'
        GROUP BY vl.vendor, vl.floor
        ORDER BY vl.vendor, vl.floor
        `,
        [vendors]
      );

      /* 4️⃣ Merge data */
      const vendorMap = {};

      vendorStatsRes.rows.forEach(v => {
        vendorMap[v.vendor] = {
          vendor: v.vendor,
          supervisors: Number(v.supervisors),
          labours: Number(v.labours),
          workedToday: Number(v.worked_today),
          currentlyWorking: Number(v.currently_working),
          floorWise: []
        };
      });

      floorWiseRes.rows.forEach(f => {
        if (vendorMap[f.vendor]) {
          vendorMap[f.vendor].floorWise.push({
            floor: f.floor,
            count: Number(f.count)
          });
        }
      });

      const vendorData = Object.values(vendorMap);

      /* 5️⃣ Summary */
      const summary = vendorData.reduce(
        (acc, v) => {
          acc.totalVendors += 1;
          acc.totalSupervisors += v.supervisors;
          acc.totalLabours += v.labours;
          acc.workedToday += v.workedToday;
          acc.currentlyWorking += v.currentlyWorking;
          return acc;
        },
        {
          totalVendors: 0,
          totalSupervisors: 0,
          totalLabours: 0,
          workedToday: 0,
          currentlyWorking: 0
        }
      );

      res.json({ summary, vendors: vendorData });

    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);


module.exports = router;
