import { useNavigate } from "react-router-dom";
import { clearAuth } from "../utils/auth";

export default function LogoutButton() {
  const navigate = useNavigate();

  const logout = () => {
    clearAuth();          // ❌ remove token + role
    navigate("/login");   // 🔁 redirect
  };

  return (
    <button
      onClick={logout}
      style={{
        background: "#b91c1c",
        color: "#fff",
        border: "none",
        padding: "10px 16px",
        borderRadius: 8,
        cursor: "pointer"
      }}
    >
      Logout
    </button>
  );
}
