import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Header } from "../../components/layout/header/Header";
import { Button } from "../../components/ui/button/Button";
import { Toast } from "../../components/ui/toast/Toast";
import { useAuthService } from "../../features/auth/services/authServiceContext";
import { clearSession, getSessionUser } from "../../features/auth/utils/session";
import { AppointmentList } from "../../features/calendar/components/AppointmentList";
import { BookingPanel } from "../../features/calendar/components/BookingPanel";
import { MonthCalendar } from "../../features/calendar/components/MonthCalendar";
import { useCalendarService } from "../../features/calendar/services/calendarServiceContext";
import { getAppointmentTypeLabel } from "../../features/calendar/utils/appointmentTypes";
import { formatShortDate, startOfMonth } from "../../features/calendar/utils/dates";
import { formatProfessionalName } from "../../features/calendar/utils/names";
import "./CalendarPage.css";

function getEmptyMessage(isProfessional, selectedDate) {
  if (!isProfessional) return "Você não tem consultas agendadas.";
  if (selectedDate) return "Nenhuma consulta marcada neste dia.";
  return "Nenhum paciente marcou consulta com você ainda.";
}

export function CalendarPage() {
  const authService = useAuthService();
  const calendarService = useCalendarService();
  const navigate = useNavigate();
  const location = useLocation();
  const user = getSessionUser();
  const firstName = user.name.split(" ")[0];
  const isProfessional = user.role === "professional";

  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [professionals, setProfessionals] = useState([]);
  const [toast, setToast] = useState(() =>
    location.state?.loggedIn ? { id: 0, text: `Login realizado. Bem-vindo(a), ${firstName}!` } : null
  );

  // The id remounts the toast, restarting its timer even when the text repeats
  function showToast(text) {
    setToast({ id: Date.now(), text });
  }

  const closeToast = useCallback(() => setToast(null), []);

  // One-time navigation state: cleared so a page reload doesn't show the toast again
  useEffect(() => {
    if (location.state) navigate(location.pathname, { replace: true, state: null });
  }, [location, navigate]);

  // Professionals only see the day they clicked; patients always see everything
  const visibleAppointments =
    isProfessional && selectedDate
      ? appointments.filter((appointment) => appointment.date === selectedDate)
      : appointments;

  useEffect(() => {
    calendarService.getAppointments({ email: user.email, role: user.role }).then(setAppointments);
  }, [calendarService, user.email, user.role]);

  // Only patients book, so only they need the list of professionals
  useEffect(() => {
    if (isProfessional) return;
    authService.getProfessionals().then(setProfessionals);
  }, [authService, isProfessional]);

  async function handleBook({ time, type, professional }) {
    const appointment = await calendarService.createAppointment({
      email: user.email,
      date: selectedDate,
      time,
      type,
      professionalEmail: professional.email,
    });
    setAppointments((current) => [...current, appointment]);
    showToast(
      `Consulta (${getAppointmentTypeLabel(type)}) com ${formatProfessionalName(professional.name)} agendada para ` +
        `${formatShortDate(appointment.date)} às ${time}.`
    );
  }

  async function handleCancel(id) {
    await calendarService.cancelAppointment({ email: user.email, id });
    setAppointments((current) => current.filter((appointment) => appointment.id !== id));
    showToast("Consulta cancelada.");
  }

  // Clicking the selected day again clears the selection
  function handleSelectDate(date) {
    setSelectedDate((current) => (current === date ? null : date));
  }

  function handleLogout() {
    clearSession();
    navigate("/");
  }

  return (
    <div className="calendar-page">
      {toast && <Toast key={toast.id} message={toast.text} onClose={closeToast} />}

      <Header>
        <span className="calendar-page__greeting">Olá, {firstName}</span>
        <Button variant="outline" size="small" onClick={handleLogout}>
          Sair
        </Button>
      </Header>

      <main className="calendar-page__content">
        <header className="calendar-page__intro">
          {isProfessional ? (
            <>
              <h1>Sua agenda</h1>
              <p>Veja as consultas que os pacientes marcaram com você. Clique em um dia para filtrar.</p>
            </>
          ) : (
            <>
              <h1>Agende sua consulta</h1>
              <p>Escolha um dia no calendário para ver os horários disponíveis.</p>
            </>
          )}
        </header>

        <div className="calendar-page__layout">
          <MonthCalendar
            month={month}
            selectedDate={selectedDate}
            appointmentDates={appointments.map((appointment) => appointment.date)}
            onSelectDate={handleSelectDate}
            onChangeMonth={setMonth}
          />

          <div className="calendar-page__side">
            {selectedDate && !isProfessional && (
              <BookingPanel
                key={selectedDate}
                email={user.email}
                date={selectedDate}
                professionals={professionals}
                onBook={handleBook}
              />
            )}

            <AppointmentList
              appointments={visibleAppointments}
              onCancel={handleCancel}
              showPatient={isProfessional}
              emptyMessage={getEmptyMessage(isProfessional, selectedDate)}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
