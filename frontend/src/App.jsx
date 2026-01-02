import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Scan from "./pages/Scan";
import Supervisor from "./pages/Supervisor";
import Orl from "./pages/Orl";
import LabourSignup from "./pages/LabourSignup";
import SupervisorSignup from "./pages/SupervisorSignup";
import AdminLogin from "./pages/AdminLogin";
import Admin from "./pages/Admin";
import ProtectedRoute from "./components/ProtectedRoute";
import { getToken, getRole } from "./utils/auth";

/**
 * Redirect user based on role
 */
function HomeRedirect() {
  const token = getToken();
  const role = getRole();

  if (!token || !role) {
    return <Navigate to="/login" replace />;
  }

  switch (role) {
    case "labour":
      return <Navigate to="/scan" replace />;
    case "supervisor":
      return <Navigate to="/supervisor" replace />;
    case "orl":
      return <Navigate to="/orl" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Root */}
        <Route path="/" element={<HomeRedirect />} />

        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup/labour" element={<LabourSignup />} />
        <Route path="/signup/supervisor" element={<SupervisorSignup />} />

        {/* Labour */}
        <Route
          path="/scan"
          element={
            <ProtectedRoute allowedRoles={["labour", "supervisor", "orl"]}>
              <Scan />
            </ProtectedRoute>
          }
        />

        {/* Supervisor */}
        <Route
          path="/supervisor"
          element={
            <ProtectedRoute allowedRoles={["supervisor"]}>
              <Supervisor />
            </ProtectedRoute>
          }
        />

        {/* ORL */}
        <Route
          path="/orl"
          element={
            <ProtectedRoute allowedRoles={["orl"]}>
              <Orl />
            </ProtectedRoute>
          }
        />

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <Admin />
          </ProtectedRoute>
        }
      />

        

        {/* Catch-all → safe redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />

        <Route
         path="/admin"
         element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <Admin />
          </ProtectedRoute>
        }
      />


      </Routes>
    </BrowserRouter>
  );
}

export default App;
