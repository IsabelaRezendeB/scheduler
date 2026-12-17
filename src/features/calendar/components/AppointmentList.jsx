import { useState } from "react";
import { LuCalendarCheck } from "react-icons/lu";
import { Button } from "../../../components/ui/button/Button";
import { ConfirmDialog } from "../../../components/ui/confirm-dialog/ConfirmDialog";
import { getAppointmentTypeLabel } from "../utils/appointmentTypes";
import { formatShortDate } from "../utils/dates";
import { formatProfessionalName } from "../utils/names";
import "./AppointmentList.css";

// Patients see who will attend them; professionals see who booked
export function AppointmentList({ appointments, onCancel, showPatient = false, emptyMessage }) {
  const [cancelingId, setCancelingId] = useState(null);
  const [appointmentToCancel, setAppointmentToCancel] = useState(null);

  const sortedAppointments = [...appointments].sort((a, b) =>
    `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
  );

  async function handleConfirmCancel() {
    const appointment = appointmentToCancel;
    setAppointmentToCancel(null);
    setCancelingId(appointment.id);
    try {
      await onCancel(appointment.id);
    } finally {
      setCancelingId(null);
    }
  }

  return (
    <section className="my-appointments panel">
      <h2 className="panel__title">Minhas consultas</h2>

      {sortedAppointments.length === 0 ? (
        <p className="panel__empty my-appointments__empty">{emptyMessage}</p>
      ) : (
        <ul className="my-appointments__items">
          {sortedAppointments.map((appointment) => (
            <li
              key={appointment.id}
              className={`my-appointments__item my-appointments__item--${appointment.type}`}
            >
              <span className="my-appointments__icon" aria-hidden="true">
                <LuCalendarCheck />
              </span>

              <div className="my-appointments__info">
                <strong>{formatShortDate(appointment.date)}</strong>
                <span>
                  {appointment.time} · {getAppointmentTypeLabel(appointment.type)}
                </span>
                {showPatient && <span>Paciente: {appointment.patient.name}</span>}
                {!showPatient && appointment.professional && (
                  <span>{formatProfessionalName(appointment.professional.name)}</span>
                )}
              </div>

              <Button
                variant="danger"
                size="small"
                onClick={() => setAppointmentToCancel(appointment)}
                disabled={cancelingId === appointment.id}
              >
                {cancelingId === appointment.id ? "Cancelando..." : "Cancelar"}
              </Button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(appointmentToCancel)}
        title="Cancelar consulta?"
        message={
          appointmentToCancel &&
          `A consulta de ${formatShortDate(appointmentToCancel.date)} às ${appointmentToCancel.time} será cancelada. Essa ação não pode ser desfeita.`
        }
        confirmLabel="Cancelar consulta"
        variant="danger"
        onConfirm={handleConfirmCancel}
        onCancel={() => setAppointmentToCancel(null)}
      />
    </section>
  );
}
