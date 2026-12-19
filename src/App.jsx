import { BrowserRouter, Route, Routes } from "react-router";
import { RequireSession } from "./features/auth/components/RequireSession";
import { AuthServiceContext } from "./features/auth/services/authServiceContext";
import { mockAuthService } from "./features/auth/services/mockAuthService";
import { CalendarServiceContext } from "./features/calendar/services/calendarServiceContext";
import { mockCalendarService } from "./features/calendar/services/mockCalendarService";
import { CalendarPage } from "./pages/calendar/CalendarPage";
import { HomePage } from "./pages/home/HomePage";
import { LoginPage } from "./pages/login/LoginPage";
import { NotFoundPage } from "./pages/not-found/NotFoundPage";
import { SettingsPage } from "./pages/settings/SettingsPage";
import { SignupPage } from "./pages/signup/SignupPage";

export default function App() {
  return (
    <AuthServiceContext value={mockAuthService}>
      <CalendarServiceContext value={mockCalendarService}>
        <BrowserRouter>
          <Routes>
            <Route index element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route
              path="/calendar/:date?"
              element={
                <RequireSession>
                  <CalendarPage />
                </RequireSession>
              }
            />
            <Route
              path="/settings"
              element={
                <RequireSession>
                  <SettingsPage />
                </RequireSession>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </CalendarServiceContext>
    </AuthServiceContext>
  );
}
