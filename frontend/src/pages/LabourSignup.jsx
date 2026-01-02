import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import api from "../api/api";
import { saveAuth, getToken, getRole } from "../utils/auth";
import { redirectByRole } from "../utils/redirectByRole";

export default function LabourSignup() {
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

  const handleRegister = async () => {
    if (!name || !phone || !vendor) {
      alert("All fields are required");
      return;
    }

    try {
      const res = await api.post("/signup/labour", {
        name,
        phone,
        vendor,
      });

      const { token, role } = res.data;

      if (!token || !role) {
        alert("Registration succeeded but login failed");
        return;
      }

      // ✅ Correct auth save
      saveAuth(token, role);

      alert("Registration successful");

      // ✅ Role-based redirect
      redirectByRole(role, navigate);

    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div>
      <h2>Labour Registration</h2>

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
        <option value="Multiflex">Multiflex</option>
        <option value="Narsi">Narsi</option>
        <option value="Siemens">Siemens</option>
        <option value="BSL-ELE">BSL-ELE</option>
        <option value="BSL-FF">BSL-FF</option>
        <option value="BSL-HVAC">BSL-HVAC</option>
        <option value="BSL-PHE">BSL-PHE</option>
      </select>

      <button onClick={handleRegister}>Register</button>
    </div>
  );
}
