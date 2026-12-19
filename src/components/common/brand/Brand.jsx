import { Link } from "react-router";
import { TbDental } from "react-icons/tb";
import "./Brand.css";

export function Brand({ to = "/" }) {
  return (
    <Link className="brand" to={to} aria-label="SorriClinic home">
      <span className="brand__mark" aria-hidden="true">
        <TbDental />
      </span>
      <span>
        Sorri<span>Clinic</span>
      </span>
    </Link>
  );
}
