import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import api from "../api/api";
import { VENDORS } from "../utils/vendors";
import { saveAuth, getToken, getRole } from "../utils/auth";
import { redirectByRole } from "../utils/redirectByRole";

export default function SupervisorSignup() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [vendor, setVendor] = useState("");

  const navigate = useNavigate();

  // ✅ Auto-redirect if already logged in
  useEffect(() => {
    const token = getToken();
    const role = getRole();

    if (token && role) {
      redirectByRole(role, navigate);
    }
  }, [navigate]);

  const signup = async () => {
    if (!name || !phone || !vendor) {
      alert("All fields are required");
      return;
    }

    try {
      const res = await api.post("/signup/supervisor", {
        name,
        phone,
        vendor,
      });

      const { token, role } = res.data;

      if (!token || !role) {
        alert("Signup succeeded but login failed");
        return;
      }

      // ✅ Correct saveAuth usage
      saveAuth(token, role);

      alert("Supervisor registered successfully");

      // ✅ Redirect based on role
      redirectByRole(role, navigate);

    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Signup failed");
    }
  };

  return (
    <div>
      <h2>Supervisor Signup</h2>

      <input
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        placeholder="Phone"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />

      <select value={vendor} onChange={(e) => setVendor(e.target.value)}>
        <option value="">Select Vendor</option>
        {VENDORS.map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>

      <button onClick={signup}>Register</button>
    </div>
  );
}
