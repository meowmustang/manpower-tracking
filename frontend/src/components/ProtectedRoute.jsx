import { Navigate } from "react-router-dom";
import { getToken, getRole } from "../utils/auth";

export default function ProtectedRoute({ allowedRoles, children }) {
  const token = getToken();
  const role = getRole();

  if (!token) {
    return <Navigate to="/login" />;
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to="/login" />;
  }

  return children;
}
