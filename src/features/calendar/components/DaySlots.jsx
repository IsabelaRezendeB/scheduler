import { useEffect, useState } from "react";
import { Button } from "../../../components/ui/button/Button";
import { useCalendarService } from "../services/calendarServiceContext";
import { formatLongDate } from "../utils/dates";
import "./DaySlots.css";

// Rendered with key={date} by the page, so its state starts fresh for every selected day
export function DaySlots({ email, date, appointments, onBook }) {
  const calendarService = useCalendarService();

  const [slots, setSlots] = useState(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [isBooking, setIsBooking] = useState(false);
  const [message, setMessage] = useState(null);

  // Reloads the free slots whenever the user's appointments change
  useEffect(() => {
    let ignore = false;
    calendarService.getAvailableSlots({ email, date }).then((result) => {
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
      await onBook(selectedTime);
      setMessage({ type: "success", text: `Consulta agendada às ${selectedTime}.` });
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

      {slots?.length === 0 && (
        <p className="panel__empty">Não há horários livres neste dia. Escolha outra data.</p>
      )}

      {slots?.length > 0 && (
        <>
          <div className="day-slots__grid">
            {slots.map((time) => (
              <button
                key={time}
                className="day-slots__slot"
                type="button"
                onClick={() => setSelectedTime(time)}
                aria-pressed={time === selectedTime}
              >
                {time}
              </button>
            ))}
          </div>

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
