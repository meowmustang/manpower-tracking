import { useState, useEffect } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";
import { getToken, getRole } from "../utils/auth";
import { redirectByRole } from "../utils/redirectByRole";

export default function Login() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const navigate = useNavigate();

  // ✅ Auto-redirect if already logged in
  useEffect(() => {
    const token = getToken();
    const role = getRole();

    if (token && role) {
      redirectByRole(role, navigate);
    }
  }, [navigate]);

  // ✅ Login handler
  const login = async () => {
    try {
      const res = await api.post("/auth/login", {
        name,
        phone,
      });

      const { token, role } = res.data;

      // Save auth
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);

      // Redirect by role
      redirectByRole(role, navigate);

    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div>
      <h2>Login</h2>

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

      <button onClick={login}>Login</button>

      <p>
        New user? <br />
        <a href="/signup/labour">Labour Signup</a> |{" "}
        <a href="/signup/supervisor">Supervisor Signup</a>
      </p>
    </div>
  );
}
