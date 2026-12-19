import { useCallback, useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router";
import { Header } from "../../components/layout/header/Header";
import { Toast } from "../../components/ui/toast/Toast";
import { UserMenu } from "../../features/auth/components/UserMenu";
import { useAuthService } from "../../features/auth/services/authServiceContext";
import { clearSession, getSessionUser } from "../../features/auth/utils/session";
import { AppointmentList } from "../../features/calendar/components/AppointmentList";
import { BookingPanel } from "../../features/calendar/components/BookingPanel";
import { MonthCalendar } from "../../features/calendar/components/MonthCalendar";
import { useCalendarService } from "../../features/calendar/services/calendarServiceContext";
import {
  formatShortDate,
  fromDateKey,
  isPast,
  isWeekend,
  startOfMonth,
  toDateKey,
} from "../../features/calendar/utils/dates";
import "./CalendarPage.css";

// The selected day comes from the URL (/calendar/2026-12-29), so it can be shared or reloaded
function isBookableDateKey(dateKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return false;
  const date = fromDateKey(dateKey);
  return toDateKey(date) === dateKey && !isPast(date) && !isWeekend(date);
}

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
  const { date } = useParams();
  const isInvalidDate = Boolean(date) && !isBookableDateKey(date);
  const selectedDate = isInvalidDate ? null : date ?? null;
  const user = getSessionUser();
  const firstName = user.name.split(" ")[0];
  const isProfessional = user.role === "professional";

  const [month, setMonth] = useState(() =>
    startOfMonth(selectedDate ? fromDateKey(selectedDate) : new Date())
  );
  const [shownDate, setShownDate] = useState(selectedDate);
  const [appointments, setAppointments] = useState([]);
  const [appointmentsStatus, setAppointmentsStatus] = useState("loading");
  const [professionals, setProfessionals] = useState([]);
  const [toast, setToast] = useState(() =>
    location.state?.loggedIn ? { id: 0, text: `Login realizado. Bem-vindo(a), ${firstName}!` } : null
  );

  // The id remounts the toast, restarting its timer even when the text repeats
  function showToast(text) {
    setToast({ id: Date.now(), text });
  }

  const closeToast = useCallback(() => setToast(null), []);

  // Back/forward to a day in another month also moves the calendar to that month
  if (selectedDate !== shownDate) {
    setShownDate(selectedDate);
    if (selectedDate) setMonth(startOfMonth(fromDateKey(selectedDate)));
  }

  // One-time navigation state: cleared so a page reload doesn't show the toast again
  useEffect(() => {
    if (location.state) navigate(location.pathname, { replace: true, state: null });
  }, [location, navigate]);

  // Professionals only see the day they clicked; patients always see everything
  const visibleAppointments =
    isProfessional && selectedDate
      ? appointments.filter((appointment) => appointment.date === selectedDate)
      : appointments;

  const requestAppointments = useCallback(
    () =>
      calendarService.getAppointments({ email: user.email, role: user.role }).then(
        (list) => {
          setAppointments(list);
          setAppointmentsStatus("ready");
        },
        () => setAppointmentsStatus("error")
      ),
    [calendarService, user.email, user.role]
  );

  useEffect(() => {
    requestAppointments();
  }, [requestAppointments]);

  function retryAppointments() {
    setAppointmentsStatus("loading");
    requestAppointments();
  }

  // Only patients book, so only they need the list of professionals
  useEffect(() => {
    if (isProfessional) return;
    authService.getProfessionals().then(setProfessionals, () => setProfessionals([]));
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
      `Consulta agendada para ` + `${formatShortDate(appointment.date)} às ${time}.`
    );
  }

  async function handleCancel(id) {
    await calendarService.cancelAppointment({ email: user.email, id });
    setAppointments((current) => current.filter((appointment) => appointment.id !== id));
    showToast("Consulta cancelada.");
  }

  // Clicking the selected day again clears the selection
  function handleSelectDate(date) {
    navigate(date === selectedDate ? "/calendar" : `/calendar/${date}`);
  }

  function handleLogout() {
    clearSession();
    navigate("/");
  }

  if (isInvalidDate) {
    return <Navigate to="/calendar" replace />;
  }

  return (
    <div className="calendar-page">
      {toast && <Toast key={toast.id} message={toast.text} onClose={closeToast} />}

      <Header brandTo="/calendar">
        <UserMenu user={user} onLogout={handleLogout} />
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
              status={appointmentsStatus}
              onRetry={retryAppointments}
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
