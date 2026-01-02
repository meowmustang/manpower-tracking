import { useState, useEffect } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";
import { saveAuth, getToken, getRole } from "../utils/auth";
import { redirectByRole } from "../utils/redirectByRole";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  // 🔁 Auto redirect if already logged in
  useEffect(() => {
    const token = getToken();
    const role = getRole();
    if (token && role) redirectByRole(role, navigate);
  }, [navigate]);

  const login = async () => {
    try {
      const res = await api.post("/admin/login", {
        username,
        password,
      });

      // ✅ CORRECT
      saveAuth(res.data.token, res.data.role);

      navigate("/admin");

    } catch (err) {
      alert(err.response?.data?.message || "Admin login failed");
    }
  };

  return (
    <div>
      <h2>Admin Login</h2>

      <input
        placeholder="Username"
        value={username}
        onChange={e => setUsername(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={e => setPassword(e.target.value)}
      />

      <button onClick={login}>Login</button>
    </div>
  );
}
