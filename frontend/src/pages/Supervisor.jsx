import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import LogoutButton from "../components/LogoutButton";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

export default function Supervisor() {
  const navigate = useNavigate();

  const [counts, setCounts] = useState(null);
  const [floorWise, setFloorWise] = useState([]);
  const [todaySummary, setTodaySummary] = useState(null);

  const loadDashboard = async () => {
    const res = await api.get("/dashboard/supervisor");

    setCounts(res.data.counts);
    setFloorWise(res.data.liveFloorWise);
    setTodaySummary(res.data.todaySummary);
  };

  useEffect(() => {
    loadDashboard();

    // 🔁 Live refresh every 30 seconds
    const interval = setInterval(loadDashboard, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!counts) return <p>Loading dashboard...</p>;

  return (
    <div style={{ padding: 20 }}>
      {/* ================= HEADER ================= */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 30
        }}
      >
        <h2>Supervisor Dashboard</h2>

        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={() => navigate("/scan")}
            style={{
              background: "#111",
              color: "#fff",
              borderRadius: 8,
              padding: "10px 16px",
              border: "none"
            }}
          >
            ➜ Go to QR Scan
          </button>

          <LogoutButton />
        </div>
      </div>

      {/* ================= SUMMARY CARDS ================= */}
      <div style={{ display: "flex", gap: 20, marginBottom: 40 }}>
        <Card title="Total Labours" value={counts.totalLabours} />
        <Card title="Worked Today" value={counts.workedToday} />
        <Card title="Currently Working" value={counts.currentlyWorking} />
        <Card title="Total Visits Today" value={todaySummary.totalVisits} />
        <Card title="Unique Labours Today" value={todaySummary.uniqueLabours} />
      </div>

      {/* ================= FLOOR-WISE LIVE ================= */}
      <h3>Live Floor Distribution</h3>

      {floorWise.length === 0 ? (
        <p>No active labours right now</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={floorWise}>
            <XAxis dataKey="floor" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="count" fill="#22c55e" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

/* ================= CARD COMPONENT ================= */

function Card({ title, value }) {
  return (
    <div
      style={{
        background: "#111",
        padding: 20,
        minWidth: 160,
        borderRadius: 8,
        textAlign: "center"
      }}
    >
      <div style={{ fontSize: 14, opacity: 0.7 }}>{title}</div>
      <div style={{ fontSize: 26, fontWeight: "bold" }}>{value}</div>
    </div>
  );
}
