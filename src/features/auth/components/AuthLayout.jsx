import { Header } from "../../../components/layout/header/Header";
import "./AuthLayout.css";

export function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="auth">
      <Header />

      <main className="auth__content">
        <div className="auth-card">
          <header className="auth-card__header">
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </header>

          {children}

          {footer && <p className="auth-card__footer">{footer}</p>}
        </div>
      </main>
    </div>
  );
}
