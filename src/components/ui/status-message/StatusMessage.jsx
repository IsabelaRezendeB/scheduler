import { LuCircleAlert, LuLoaderCircle } from "react-icons/lu";
import { Button } from "../button/Button";
import "./StatusMessage.css";

/**
 * Message shown in place of data: while it loads, when the request fails or when there is none.
 * status: "loading" | "error" | "empty". `onRetry` adds a "Tentar novamente" button to errors.
 */
export function StatusMessage({ status = "empty", onRetry, className = "", children }) {
  return (
    <div
      className={`status-message status-message--${status} ${className}`.trim()}
      role={status === "error" ? "alert" : "status"}
    >
      {status === "loading" && <LuLoaderCircle className="status-message__icon" aria-hidden="true" />}
      {status === "error" && <LuCircleAlert className="status-message__icon" aria-hidden="true" />}

      <p>{children}</p>

      {status === "error" && onRetry && (
        <Button variant="outline" size="small" onClick={onRetry}>
          Tentar novamente
        </Button>
      )}
    </div>
  );
}
