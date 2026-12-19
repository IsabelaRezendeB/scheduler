import { useState } from "react";
import { Button } from "../../../components/ui/button/Button";
import { StatusMessage } from "../../../components/ui/status-message/StatusMessage";
import { useCalendarService } from "../services/calendarServiceContext";
import { APPOINTMENT_TYPES, DEFAULT_APPOINTMENT_TYPE } from "../utils/appointmentTypes";
import { formatLongDate } from "../utils/dates";
import { formatProfessionalName } from "../utils/names";
import "./BookingPanel.css";

const STEP_TITLES = ["Tipo de consulta", "Profissional", "Horário"];

// Three-step booking for the selected day. Rendered with key={date}, so it restarts on every new day.
export function BookingPanel({ email, date, professionals, onBook }) {
  const calendarService = useCalendarService();

  const [step, setStep] = useState(1);
  const [type, setType] = useState(DEFAULT_APPOINTMENT_TYPE);
  const [professionalEmail, setProfessionalEmail] = useState("");
  const [slots, setSlots] = useState(null);
  const [slotsError, setSlotsError] = useState("");
  const [time, setTime] = useState("");
  const [isBooking, setIsBooking] = useState(false);
  const [error, setError] = useState("");

  const professional = professionals.find((item) => item.email === professionalEmail);
  const hasFreeSlots = slots?.some((slot) => slot.available);

  async function loadSlots() {
    setSlots(null);
    setSlotsError("");
    setTime("");
    try {
      setSlots(await calendarService.getDaySlots({ email, date, professionalEmail }));
    } catch (loadError) {
      setSlotsError(loadError.message);
    }
  }

  function goToProfessional() {
    setError("");
    setStep(2);
  }

  function goToTime() {
    setStep(3);
    loadSlots();
  }

  async function handleFinish() {
    setIsBooking(true);
    setError("");
    try {
      await onBook({ time, type, professional });
      setStep(1);
      setType(DEFAULT_APPOINTMENT_TYPE);
      setProfessionalEmail("");
      setTime("");
    } catch (bookingError) {
      setError(bookingError.message);
      loadSlots();
    } finally {
      setIsBooking(false);
    }
  }

  return (
    <section className="booking-panel panel" aria-live="polite">
      <header>
        <h2 className="panel__title">Agendar consulta</h2>
        <p className="booking-panel__date">{formatLongDate(date)}</p>
        <p className="booking-panel__step">
          Etapa {step} de {STEP_TITLES.length} · {STEP_TITLES[step - 1]}
        </p>
      </header>

      <div className="booking-panel__body">
        {error && <p className="booking-panel__error">{error}</p>}

        {step === 1 && (
          <fieldset className="booking-panel__types">
            <legend className="booking-panel__label">Qual o tipo de consulta?</legend>
            {APPOINTMENT_TYPES.map(({ value, label }) => (
              <label key={value} className="booking-panel__type">
                <input
                  type="radio"
                  name="appointmentType"
                  value={value}
                  checked={value === type}
                  onChange={() => setType(value)}
                />
                {label}
              </label>
            ))}
          </fieldset>
        )}

        {step === 2 && (
          <label className="booking-panel__field">
            <span className="booking-panel__label">Com qual profissional?</span>
            <select
              className="booking-panel__select"
              value={professionalEmail}
              onChange={(event) => setProfessionalEmail(event.target.value)}
            >
              <option value="" disabled>
                Selecione um profissional
              </option>
              {professionals.map((item) => (
                <option key={item.email} value={item.email}>
                  {formatProfessionalName(item.name)}
                </option>
              ))}
            </select>
          </label>
        )}

        {step === 3 && (
          <>
            <p className="booking-panel__label">Horários de {formatProfessionalName(professional.name)}</p>

            {slots === null && !slotsError && (
              <StatusMessage status="loading">Carregando horários...</StatusMessage>
            )}

            {slotsError && (
              <StatusMessage status="error" onRetry={loadSlots}>
                {slotsError}
              </StatusMessage>
            )}

            {slots && (
              <div className="booking-panel__slots">
                {slots.map((slot) => (
                  <button
                    key={slot.time}
                    className="booking-panel__slot"
                    type="button"
                    onClick={() => setTime(slot.time)}
                    disabled={!slot.available}
                    aria-pressed={slot.time === time}
                    title={slot.available ? undefined : "Horário ocupado"}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            )}

            {slots && !hasFreeSlots && (
              <StatusMessage>
                Não há horários livres com este profissional. Volte e escolha outro.
              </StatusMessage>
            )}
          </>
        )}
      </div>

      <footer className="booking-panel__actions">
        {step > 1 && (
          <Button variant="outline" onClick={() => setStep(step - 1)} disabled={isBooking}>
            Voltar
          </Button>
        )}

        {step === 1 && <Button onClick={goToProfessional}>Próximo</Button>}

        {step === 2 && (
          <Button onClick={goToTime} disabled={!professionalEmail}>
            Próximo
          </Button>
        )}

        {step === 3 && (
          <Button onClick={handleFinish} disabled={!time || isBooking}>
            {isBooking ? "Finalizando..." : "Finalizar"}
          </Button>
        )}
      </footer>
    </section>
  );
}
