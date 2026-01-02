export function redirectByRole(role, navigate) {
  switch (role) {
    case "labour":
      navigate("/scan", { replace: true });
      break;
    case "supervisor":
      navigate("/supervisor", { replace: true });
      break;
    case "orl":
      navigate("/orl", { replace: true });
      break;
    case "admin":
      navigate("/admin", { replace: true });
      break;
    default:
      navigate("/login", { replace: true });
  }
}
