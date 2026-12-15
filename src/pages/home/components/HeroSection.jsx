import { Button } from "../../../components/ui/button/Button";
import { CalendarPreview } from "./CalendarPreview";

export function HeroSection() {
  return (
    <section className="hero">
      <div className="hero__content">
        <h1>
          Healthcare scheduling, <span>at your disposal.</span>
        </h1>

        <p className="hero__description">
          Make time for what matters. Find a convenient appointment,
          connect with healthcare professionals, and keep your care
          organized in one simple place.
        </p>

        <div className="hero__actions">
          <Button variant="primary" href="#schedule">
            Schedule an appointment
          </Button>
          <Button variant="text" href="#contact" >
            Contact us
          </Button>
        </div>
      </div>

      <div className="hero__visual">
        <div className="visual-orbit visual-orbit--one" />
        <div className="visual-orbit visual-orbit--two" />

        <div className="floating-pill floating-pill--top">
          <span className="floating-pill__icon">✦</span>
          Care made simple
        </div>

        <CalendarPreview />

        <div className="floating-pill floating-pill--bottom">
          <span className="floating-pill__check">✓</span>
          Your next visit, sorted
        </div>
      </div>
    </section>
  );
}
