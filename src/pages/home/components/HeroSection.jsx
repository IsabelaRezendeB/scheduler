import { Button } from "../../../components/ui/button/Button";
import { CalendarPreview } from "./CalendarPreview";
import { LuCheck, LuSparkles } from "react-icons/lu";

export function HeroSection() {
  return (
    <section className="hero">
      <div className="hero__content">
        <h1>
          Cuidados odontológicos, <span>à sua disposição.</span>
        </h1>

        <p className="hero__description">
          Agende suas consultas de forma prática e eficiente. Encontre horários convenientes, receba notificações e mantenha-se organizado em um só lugar.
        </p>

        <div className="hero__actions">
          {/* Guests are sent to the login page by RequireSession */}
          <Button variant="primary" to="/calendar">
            Agendar consulta
          </Button>
          {/* No contact page yet: the link leads to the 404 page */}
          <Button variant="text" to="/contact">
            Contate-nos
          </Button>
        </div>
      </div>

      <div className="hero__visual">
        <div className="visual-orbit visual-orbit--one" />
        <div className="visual-orbit visual-orbit--two" />

        <div className="floating-pill floating-pill--top">
          <LuSparkles className="floating-pill__icon" aria-hidden="true" />
          Cuidado simplificado
        </div>

        <CalendarPreview />

        <div className="floating-pill floating-pill--bottom">
          <span className="floating-pill__check" aria-hidden="true">
            <LuCheck />
          </span>
          Seu próximo atendimento, agendado
        </div>
      </div>
    </section>
  );
}
