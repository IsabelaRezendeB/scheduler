import { useEffect } from "react";
import { LuCircleAlert, LuCircleCheck, LuX } from "react-icons/lu";
import { Tooltip } from "../tooltip/Tooltip";
import "./Toast.css";

const DISPLAY_TIME_MS = 4000;

const ICONS = {
  success: LuCircleCheck,
  error: LuCircleAlert,
};

/**
 * Notification at the top center of the screen. Closes by itself after a few seconds.
 * variant: "success" | "error"
 */
export function Toast({ message, variant = "success", onClose }) {
  const Icon = ICONS[variant];

  useEffect(() => {
    const timer = setTimeout(onClose, DISPLAY_TIME_MS);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`toast toast--${variant}`}
      role={variant === "error" ? "alert" : "status"}
    >
      <Icon className="toast__icon" aria-hidden="true" />
      <span>{message}</span>
      <Tooltip label="Fechar">
        <button className="toast__close" type="button" onClick={onClose} aria-label="Close">
          <LuX aria-hidden="true" />
        </button>
      </Tooltip>
    </div>
  );
}
