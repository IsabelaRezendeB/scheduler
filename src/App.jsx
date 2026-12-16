import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { AuthServiceContext } from "./features/auth/services/authServiceContext";
import { mockAuthService } from "./features/auth/services/mockAuthService";
import { HomePage } from "./pages/home/HomePage";
import { LoginPage } from "./pages/login/LoginPage";
import { SignupPage } from "./pages/signup/SignupPage";

export default function App() {
  return (
    <AuthServiceContext value={mockAuthService}>
      <BrowserRouter>
        <Routes>
          <Route index element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthServiceContext>
  );
}
