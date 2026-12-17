import { Navigate } from "react-router";
import { getSessionUser } from "../utils/session";

// Sends visitors without a session to the login page
export function RequireSession({ children }) {
  return getSessionUser() ? children : <Navigate to="/login" replace />;
}
