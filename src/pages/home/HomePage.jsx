import { Header } from "../../components/layout/header/Header";
import { Footer } from "../../components/layout/footer/Footer";
import { Button } from "../../components/ui/button/Button";
import { HeroSection } from "./components/HeroSection";
import { BenefitsRow } from "./components/BenefitsRow";
import "./HomePage.css";

export function HomePage() {
  return (
    <div className="page" id="home">
      <Header>
        <Button variant="text" to="/login">
          Entre
        </Button>
        <Button size="small" to="/signup">
          Cadastre-se
        </Button>
      </Header>

      <main>
        <HeroSection />
        <BenefitsRow />
      </main>

      <Footer />
    </div>
  );
}
