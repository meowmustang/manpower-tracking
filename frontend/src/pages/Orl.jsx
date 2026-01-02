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
  ResponsiveContainer,
} from "recharts";

export default function Orl() {
  const [summary, setSummary] = useState(null);
  const [vendors, setVendors] = useState([]);
  const navigate = useNavigate(); // ✅ correct place

  const loadDashboard = async () => {
    const res = await api.get("/dashboard/orl");
    setSummary(res.data.summary);
    setVendors(res.data.vendors);
  };

  useEffect(() => {
    loadDashboard();

    const interval = setInterval(loadDashboard, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!summary) return <p>Loading dashboard...</p>;

  return (
    <div style={{ padding: 20 }}>

      

      {/* HEADER */}
      <div style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 30
    }}>
      <h2>ORL Dashboard</h2>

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
      <div style={{ display: "flex", gap: 20, marginBottom: 30 }}>
        <Card title="Vendors" value={summary.totalVendors} />
        <Card title="Supervisors" value={summary.totalSupervisors} />
        <Card title="Labours" value={summary.totalLabours} />
        <Card title="Worked Today" value={summary.workedToday} />
        <Card title="Currently Working" value={summary.currentlyWorking} />
      </div>

      {/* ================= VENDOR-WISE ================= */}
      {vendors.map(v => (
        <div key={v.vendor} style={{ marginBottom: 50 }}>
          <h3>{v.vendor}</h3>

          {/* SUPERVISOR / LABOUR */}
          <ResponsiveContainer width="100%" height={250}>
            <BarChart
              data={[
                {
                  name: v.vendor,
                  Supervisors: v.supervisors,
                  Labours: v.labours,
                },
              ]}
            >
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Supervisors" fill="#4f46e5" />
              <Bar dataKey="Labours" fill="#22c55e" />
            </BarChart>
          </ResponsiveContainer>

          {/* WORK STATUS */}
          <ResponsiveContainer width="100%" height={250}>
            <BarChart
              data={[
                {
                  name: v.vendor,
                  WorkedToday: v.workedToday,
                  CurrentlyWorking: v.currentlyWorking,
                },
              ]}
            >
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="WorkedToday" fill="#f59e0b" />
              <Bar dataKey="CurrentlyWorking" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>

          {/* FLOOR-WISE LIVE */}
          {v.floorWise.length > 0 && (
            <>
              <h4>Live Floor Distribution</h4>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={v.floorWise}>
                  <XAxis dataKey="floor" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#06b6d4" />
                </BarChart>
              </ResponsiveContainer>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

/* ================= SMALL CARD ================= */
function Card({ title, value }) {
  return (
    <div
      style={{
        background: "#111",
        padding: 20,
        minWidth: 150,
        borderRadius: 8,
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 14, opacity: 0.7 }}>{title}</div>
      <div style={{ fontSize: 26, fontWeight: "bold" }}>{value}</div>
    </div>
  );
}
