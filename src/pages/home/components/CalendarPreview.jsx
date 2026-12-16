import { LuCalendarDays } from "react-icons/lu";

const WEEK_DAYS = [
  { day: "SEG", date: "14" },
  { day: "TER", date: "15" },
  { day: "QUA", date: "16", active: true },
  { day: "QUI", date: "17" },
  { day: "SEX", date: "18" },
];

const APPOINTMENTS = [
  { time: "09:00 AM", title: "Consulta rotineira", doctor: "Dra. Isadora", color: "blue" },
  { time: "11:30 AM", title: "Consulta de acompanhamento", doctor: "Dr. Guilherme", color: "green" },
];

export function CalendarPreview() {
  return (
    <div className="visual-card" aria-label="Illustration of a weekly appointment calendar">
      <div className="visual-card__top">
        <div>
          <span className="eyebrow">SEU CALENDÁRIO ORGANIZADO</span>
          <h2>Próximas consultas</h2>
        </div>
        <span className="calendar-icon" aria-hidden="true">
          <LuCalendarDays />
        </span>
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
        <span>Mantenha sua saúde dental em dia de maneira eficiente.</span>
      </div>
    </div>
  );
}
