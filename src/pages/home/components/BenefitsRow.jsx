const BENEFITS = [
  { icon: "◷", text: "Convenient appointment planning" },
  { icon: "♡", text: "Care centered around you" },
  { icon: "⌁", text: "A clearer view of your schedule" },
];

export function BenefitsRow() {
  return (
    <section className="trust-row" aria-label="Benefits">
      {BENEFITS.map(({ icon, text }) => (
        <div key={text}>
          <span className="trust-row__icon">{icon}</span> {text}
        </div>
      ))}
    </section>
  );
}
