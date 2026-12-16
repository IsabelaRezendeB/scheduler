import { useEffect, useState } from "react";
import { Button } from "../../../components/ui/button/Button";
import { useCalendarService } from "../services/calendarServiceContext";
import {
  APPOINTMENT_TYPES,
  DEFAULT_APPOINTMENT_TYPE,
  getAppointmentTypeLabel,
} from "../utils/appointmentTypes";
import { formatLongDate } from "../utils/dates";
import "./DaySlots.css";

// Rendered with key={date} by the page, so its state starts fresh for every selected day
export function DaySlots({ email, date, appointments, onBook }) {
  const calendarService = useCalendarService();

  const [slots, setSlots] = useState(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedType, setSelectedType] = useState(DEFAULT_APPOINTMENT_TYPE);
  const [isBooking, setIsBooking] = useState(false);
  const [message, setMessage] = useState(null);

  const hasFreeSlots = slots?.some((slot) => slot.available);

  // Reloads the slots whenever the user's appointments change
  useEffect(() => {
    let ignore = false;
    calendarService.getDaySlots({ email, date }).then((result) => {
      if (!ignore) setSlots(result);
    });
    return () => {
      ignore = true;
    };
  }, [calendarService, email, date, appointments]);

  async function handleConfirm() {
    setIsBooking(true);
    setMessage(null);
    try {
      await onBook({ time: selectedTime, type: selectedType });
      setMessage({
        type: "success",
        text: `Consulta (${getAppointmentTypeLabel(selectedType)}) agendada às ${selectedTime}.`,
      });
      setSelectedTime("");
    } catch (bookingError) {
      setMessage({ type: "error", text: bookingError.message });
    } finally {
      setIsBooking(false);
    }
  }

  return (
    <section className="day-slots panel" aria-live="polite">
      <h2 className="panel__title">Horários disponíveis</h2>
      <p className="day-slots__date">{formatLongDate(date)}</p>

      {message && (
        <p className={`day-slots__message day-slots__message--${message.type}`}>{message.text}</p>
      )}

      {slots === null && <p className="panel__empty">Carregando horários...</p>}

      {slots && (
        <div className="day-slots__grid">
          {slots.map(({ time, available }) => (
            <button
              key={time}
              className="day-slots__slot"
              type="button"
              onClick={() => setSelectedTime(time)}
              disabled={!available}
              aria-pressed={time === selectedTime}
              title={available ? undefined : "Horário ocupado"}
            >
              {time}
            </button>
          ))}
        </div>
      )}

      {slots && !hasFreeSlots && (
        <p className="panel__empty">Não há horários livres neste dia. Escolha outra data.</p>
      )}

      {hasFreeSlots && (
        <>

          <fieldset className="day-slots__types">
            <legend className="day-slots__legend">Tipo de consulta</legend>
            {APPOINTMENT_TYPES.map(({ value, label }) => (
              <label key={value} className="day-slots__type">
                <input
                  type="radio"
                  name="appointmentType"
                  value={value}
                  checked={value === selectedType}
                  onChange={() => setSelectedType(value)}
                />
                {label}
              </label>
            ))}
          </fieldset>

          <Button
            className="day-slots__confirm"
            onClick={handleConfirm}
            disabled={!selectedTime || isBooking}
          >
            {isBooking ? "Agendando..." : "Confirmar agendamento"}
          </Button>
        </>
      )}
    </section>
  );
}
