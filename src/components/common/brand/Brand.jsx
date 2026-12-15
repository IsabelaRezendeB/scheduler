import "./Brand.css";

export function Brand() {
  return (
    <a className="brand" href="#home" aria-label="MediSchedule home">
      <span className="brand__mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none">
          <rect x="3" y="3" width="34" height="34" rx="11" fill="currentColor" opacity=".12" />
          <path d="M20 10v20M10 20h20" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </span>
      <span>
        Medi<span>Schedule</span>
      </span>
    </a>
  );
}
