import { getRoleLabel } from "../utils/roles";
import "./RoleBadge.css";

export function RoleBadge({ role }) {
  return <span className="role-badge">{getRoleLabel(role)}</span>;
}
