const WEEK_DAYS = [
  { day: "MON", date: "12" },
  { day: "TUE", date: "13" },
  { day: "WED", date: "14", active: true },
  { day: "THU", date: "15" },
  { day: "FRI", date: "16" },
];

const APPOINTMENTS = [
  { time: "09:00 AM", title: "General consultation", doctor: "Dr. Olivia Bennett", color: "blue" },
  { time: "11:30 AM", title: "Follow-up visit", doctor: "Dr. James Wilson", color: "green" },
];

export function CalendarPreview() {
  return (
    <div className="visual-card" aria-label="Illustration of a weekly appointment calendar">
      <div className="visual-card__top">
        <div>
          <span className="eyebrow">YOUR WEEK, ORGANIZED</span>
          <h2>Upcoming appointments</h2>
        </div>
        <span className="calendar-icon" aria-hidden="true">▦</span>
      </div>

      <div className="week-strip" aria-hidden="true">
        {WEEK_DAYS.map(({ day, date, active }) => (
          <div className={`week-day ${active ? "week-day--active" : ""}`} key={day}>
            <span>{day}</span>
            <strong>{date}</strong>
          </div>
        ))}
      </div>

      <div className="appointment-list">
        {APPOINTMENTS.map(({ time, title, doctor, color }) => (
          <div className={`appointment appointment--${color}`} key={time}>
            <span className="appointment__time">{time}</span>
            <div>
              <strong>{title}</strong>
              <span>{doctor}</span>
            </div>
            <span className="appointment__dot" />
          </div>
        ))}
      </div>

      <div className="visual-card__footer">
        <span className="status-check" aria-hidden="true">✓</span>
        <span>Stay on top of your health, one visit at a time.</span>
      </div>
    </div>
  );
}
