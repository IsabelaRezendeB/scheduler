import { LuHeartHandshake, LuSmile } from "react-icons/lu";
import { TbDental } from "react-icons/tb";

const BENEFITS = [
  { Icon: LuHeartHandshake, text: "Tratamento humanizado" },
  { Icon: LuSmile, text: "Estética, funcionalidade e bem-estar" },
  { Icon: TbDental, text: "Implantes, facetas, próteses e muito mais" },
];

export function BenefitsRow() {
  return (
    <section className="trust-row" aria-label="Benefits">
      {BENEFITS.map(({ Icon, text }) => (
        <div key={text}>
          <Icon className="trust-row__icon" aria-hidden="true" />
          {text}
        </div>
      ))}
    </section>
  );
}
