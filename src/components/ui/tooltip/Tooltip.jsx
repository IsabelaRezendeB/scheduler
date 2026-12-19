import "./Tooltip.css";

/**
 * Shows a short label next to an icon button on hover or keyboard focus.
 * The button keeps its own aria-label, so the bubble is hidden from screen readers.
 * placement: "bottom" | "top"; align: "center" | "start" | "end"
 */
export function Tooltip({ label, placement = "bottom", align = "center", className = "", children }) {
  const classes = ["tooltip", `tooltip--${placement}`, `tooltip--${align}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes}>
      {children}
      <span className="tooltip__bubble" aria-hidden="true">
        {label}
      </span>
    </span>
  );
}
