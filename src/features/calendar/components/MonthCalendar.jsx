import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import {
  WEEKDAY_LABELS,
  addMonths,
  formatMonth,
  getMonthCells,
  isPast,
  isWeekend,
  startOfMonth,
  toDateKey,
} from "../utils/dates";
import { Tooltip } from "../../../components/ui/tooltip/Tooltip";
import "./MonthCalendar.css";

export function MonthCalendar({ month, selectedDate, appointmentDates, onSelectDate, onChangeMonth }) {
  const todayKey = toDateKey(new Date());
  const isCurrentMonth = toDateKey(month) === toDateKey(startOfMonth(new Date()));

  return (
    <section className="month-calendar panel" aria-label="Calendar">
      <div className="month-calendar__header">
        <Tooltip label="Mês anterior">
          <button
            className="month-calendar__nav"
            type="button"
            onClick={() => onChangeMonth(addMonths(month, -1))}
            disabled={isCurrentMonth}
            aria-label="Previous month"
          >
            <LuChevronLeft aria-hidden="true" />
          </button>
        </Tooltip>

        <h2 className="month-calendar__title">{formatMonth(month)}</h2>

        <Tooltip label="Próximo mês">
          <button
            className="month-calendar__nav"
            type="button"
            onClick={() => onChangeMonth(addMonths(month, 1))}
            aria-label="Next month"
          >
            <LuChevronRight aria-hidden="true" />
          </button>
        </Tooltip>
      </div>

      <div className="month-calendar__grid">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label} className="month-calendar__weekday">
            {label}
          </span>
        ))}

        {getMonthCells(month).map((date, index) => {
          if (!date) return <span key={`empty-${index}`} />;

          const dateKey = toDateKey(date);
          const classes = [
            "month-calendar__day",
            dateKey === todayKey && "month-calendar__day--today",
            dateKey === selectedDate && "month-calendar__day--selected",
            appointmentDates.includes(dateKey) && "month-calendar__day--booked",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <button
              key={dateKey}
              className={classes}
              type="button"
              onClick={() => onSelectDate(dateKey)}
              disabled={isPast(date) || isWeekend(date)}
              aria-pressed={dateKey === selectedDate}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>

      <div className="month-calendar__legend">
        <span>
          <span className="month-calendar__dot" aria-hidden="true" /> Dia com consulta agendada
        </span>
        <span>Sem atendimento aos fins de semana</span>
      </div>
    </section>
  );
}
