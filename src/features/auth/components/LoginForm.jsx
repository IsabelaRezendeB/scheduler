import { useCallback, useEffect, useState } from "react";
import { LuChevronDown } from "react-icons/lu";
import { useLocation, useNavigate } from "react-router";
import { Button } from "../../../components/ui/button/Button";
import { Input } from "../../../components/ui/input/Input";
import { Toast } from "../../../components/ui/toast/Toast";
import { useAuthService } from "../services/authServiceContext";
import { getRoleLabel } from "../utils/roles";
import { saveSessionUser } from "../utils/session";

// Lets a long e-mail wrap before the "@" in the narrow demo cards
function withEmailBreak(email) {
  const [name, domain] = email.split("@");
  return (
    <>
      {name}
      <wbr />@{domain}
    </>
  );
}

export function LoginForm() {
  const authService = useAuthService();
  const navigate = useNavigate();
  const location = useLocation();
  const justRegistered = location.state?.registered;

  const [demoAccounts, setDemoAccounts] = useState(null);
  const [email, setEmail] = useState(location.state?.email ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState(
    justRegistered ? "Cadastro realizado! Entre com seu e-mail e senha." : null
  );

  const closeToast = useCallback(() => setToast(null), []);

  // Mock-only: no card is shown if the sample accounts can't be loaded
  useEffect(() => {
    authService.getDemoAccounts?.().then(setDemoAccounts, () => setDemoAccounts(null));
  }, [authService]);

  // One-time navigation state: cleared so a page reload doesn't show the toast again
  useEffect(() => {
    if (location.state) navigate(location.pathname, { replace: true, state: null });
  }, [location, navigate]);

  function fillAccount(account) {
    setEmail(account.email);
    setPassword(account.password);
    setError("");
  }

  // Only runs when the browser validation passes
  async function handleSubmit(event) {
    event.preventDefault();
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

      {demoAccounts && (
        <details className="demo-accounts">
          <summary className="demo-accounts__summary">
            <strong>Contas de demonstração</strong>
            <span className="demo-accounts__toggle">
              <span className="demo-accounts__toggle-open">Ver contas</span>
              <span className="demo-accounts__toggle-close">Ocultar</span>
              <LuChevronDown aria-hidden="true" />
            </span>
          </summary>

          <div className="demo-accounts__content">
            <p>
              Como este projeto é um MVP sem servidor real, use uma das contas abaixo para testar o
              sistema como paciente ou como profissional.
            </p>

            <ul className="demo-accounts__list">
              {demoAccounts.map((account) => (
                <li key={account.email} className="demo-accounts__item">
                  <span className="demo-accounts__role">{getRoleLabel(account.role)}</span>
                  <span className="demo-accounts__name">{account.name}</span>
                  <code>{withEmailBreak(account.email)}</code>
                  <span>
                    Senha: <code>{account.password}</code>
                  </span>
                  <Button variant="outline" size="small" onClick={() => fillAccount(account)}>
                    Usar esta conta
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </details>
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
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />

      <Input
        label="Senha"
        name="password"
        type="password"
        placeholder="Digite sua senha"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Entrando..." : "Entrar"}
      </Button>
    </form>
  );
}
