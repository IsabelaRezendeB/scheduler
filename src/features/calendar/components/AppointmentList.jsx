import { useState } from "react";
import { LuCalendarCheck } from "react-icons/lu";
import { Button } from "../../../components/ui/button/Button";
import { getAppointmentTypeLabel } from "../utils/appointmentTypes";
import { formatShortDate } from "../utils/dates";
import "./AppointmentList.css";

export function AppointmentList({ appointments, onCancel }) {
  const [cancelingId, setCancelingId] = useState(null);

  const sortedAppointments = [...appointments].sort((a, b) =>
    `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
  );

  async function handleCancel(appointment) {
    const confirmed = window.confirm(
      `Deseja cancelar a consulta de ${formatShortDate(appointment.date)} às ${appointment.time}?`
    );
    if (!confirmed) return;

    setCancelingId(appointment.id);
    try {
      await onCancel(appointment.id);
    } finally {
      setCancelingId(null);
    }
  }

  return (
    <section className="appointment-list panel">
      <h2 className="panel__title">Minhas consultas</h2>

      {sortedAppointments.length === 0 ? (
        <p className="panel__empty">Você não tem consultas agendadas.</p>
      ) : (
        <ul className="appointment-list__items">
          {sortedAppointments.map((appointment) => (
            <li
              key={appointment.id}
              className={`appointment-list__item appointment-list__item--${appointment.type}`}
            >
              <span className="appointment-list__icon" aria-hidden="true">
                <LuCalendarCheck />
              </span>

              <div className="appointment-list__info">
                <strong>{formatShortDate(appointment.date)}</strong>
                <span>
                  {appointment.time} · {getAppointmentTypeLabel(appointment.type)}
                </span>
              </div>

              <Button
                variant="danger"
                size="small"
                onClick={() => handleCancel(appointment)}
                disabled={cancelingId === appointment.id}
              >
                {cancelingId === appointment.id ? "Cancelando..." : "Cancelar"}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
