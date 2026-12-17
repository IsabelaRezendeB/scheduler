import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Button } from "../../../components/ui/button/Button";
import { Input } from "../../../components/ui/input/Input";
import { Toast } from "../../../components/ui/toast/Toast";
import { useAuthService } from "../services/authServiceContext";
import { saveSessionUser } from "../utils/session";

export function LoginForm() {
  const authService = useAuthService();
  const navigate = useNavigate();
  const location = useLocation();
  const justRegistered = location.state?.registered;
  const { demoCredentials } = authService;

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState(
    justRegistered ? "Cadastro realizado! Entre com seu e-mail e senha." : null
  );

  const closeToast = useCallback(() => setToast(null), []);

  // One-time navigation state: cleared so a page reload doesn't show the toast again
  useEffect(() => {
    if (location.state) navigate(location.pathname, { replace: true, state: null });
  }, [location, navigate]);

  // Only runs when the browser validation passes
  async function handleSubmit(event) {
    event.preventDefault();
    const { email, password } = Object.fromEntries(new FormData(event.currentTarget));

    setError("");
    setIsSubmitting(true);
    try {
      const user = await authService.login({ email, password });
      saveSessionUser(user);
      navigate("/calendar", { state: { loggedIn: true } });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      {toast && <Toast message={toast} onClose={closeToast} />}

      {demoCredentials && (
        <div className="auth-form__message auth-form__message--info">
          <strong>Conta de demonstração</strong>
          <span>
            E-mail: <code>{demoCredentials.email}</code>
          </span>
          <span>
            Senha: <code>{demoCredentials.password}</code>
          </span>
        </div>
      )}
      {error && (
        <p className="auth-form__message auth-form__message--error" role="alert">
          {error}
        </p>
      )}

      <Input
        label="E-mail"
        name="email"
        type="email"
        placeholder="seuemail@exemplo.com"
        autoComplete="email"
        defaultValue={location.state?.email}
        required
      />

      <Input
        label="Senha"
        name="password"
        type="password"
        placeholder="Digite sua senha"
        autoComplete="current-password"
        required
      />

      {/* <div className="auth-form__options">
        <label className="auth-form__checkbox">
          <input type="checkbox" name="remember" />
          Lembrar de mim
        </label>
        <a className="text-link auth-form__forgot" href="#forgot-password">
          Esqueceu a senha?
        </a>
      </div> */}

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Entrando..." : "Entrar"}
      </Button>
    </form>
  );
}
