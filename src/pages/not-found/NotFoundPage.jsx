import { LuSearchX } from "react-icons/lu";
import { useLocation } from "react-router";
import { Header } from "../../components/layout/header/Header";
import { Button } from "../../components/ui/button/Button";
import "./NotFoundPage.css";

export function NotFoundPage() {
  const location = useLocation();

  return (
    <div className="not-found">
      <Header />

      <main className="not-found__content">
        <span className="not-found__icon" aria-hidden="true">
          <LuSearchX />
        </span>
        <p className="not-found__code">Erro 404</p>
        <h1>Página não encontrada</h1>
        <p className="not-found__description">
          O endereço <code>{location.pathname}</code> não existe ou ainda não está disponível.
        </p>
        <Button to="/">Voltar ao início</Button>
      </main>
    </div>
  );
}
