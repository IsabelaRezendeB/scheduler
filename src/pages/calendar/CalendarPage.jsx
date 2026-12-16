import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Header } from "../../components/layout/header/Header";
import { Button } from "../../components/ui/button/Button";
import { clearSession, getSessionUser } from "../../features/auth/utils/session";
import { AppointmentList } from "../../features/calendar/components/AppointmentList";
import { DaySlots } from "../../features/calendar/components/DaySlots";
import { MonthCalendar } from "../../features/calendar/components/MonthCalendar";
import { useCalendarService } from "../../features/calendar/services/calendarServiceContext";
import { startOfMonth } from "../../features/calendar/utils/dates";
import "./CalendarPage.css";

export function CalendarPage() {
  const calendarService = useCalendarService();
  const navigate = useNavigate();
  const user = getSessionUser();
  const firstName = user.name.split(" ")[0];

  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState(null);
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    calendarService.getAppointments({ email: user.email }).then(setAppointments);
  }, [calendarService, user.email]);

  async function handleBook({ time, type }) {
    const appointment = await calendarService.createAppointment({
      email: user.email,
      date: selectedDate,
      time,
      type,
    });
    setAppointments((current) => [...current, appointment]);
  }

  async function handleCancel(id) {
    await calendarService.cancelAppointment({ email: user.email, id });
    setAppointments((current) => current.filter((appointment) => appointment.id !== id));
  }

  function handleLogout() {
    clearSession();
    navigate("/");
  }

  return (
    <div className="calendar-page">
      <Header>
        <span className="calendar-page__greeting">Olá, {firstName}</span>
        <Button variant="outline" size="small" onClick={handleLogout}>
          Sair
        </Button>
      </Header>

      <main className="calendar-page__content">
        <header className="calendar-page__intro">
          <h1>Agende sua consulta</h1>
          <p>Escolha um dia no calendário para ver os horários disponíveis.</p>
        </header>

        <div className="calendar-page__layout">
          <MonthCalendar
            month={month}
            selectedDate={selectedDate}
            appointmentDates={appointments.map((appointment) => appointment.date)}
            onSelectDate={setSelectedDate}
            onChangeMonth={setMonth}
          />

          <div className="calendar-page__side">
            {selectedDate ? (
              <DaySlots
                key={selectedDate}
                email={user.email}
                date={selectedDate}
                appointments={appointments}
                onBook={handleBook}
              />
            ) : (
              <section className="panel">
                <h2 className="panel__title">Horários disponíveis</h2>
                <p className="panel__empty">Selecione um dia no calendário.</p>
              </section>
            )}

            <AppointmentList appointments={appointments} onCancel={handleCancel} />
          </div>
        </div>
      </main>
    </div>
  );
}
