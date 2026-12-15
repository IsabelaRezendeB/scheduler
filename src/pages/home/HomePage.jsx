import { Header } from "../../components/layout/header/Header";
import { Footer } from "../../components/layout/footer/Footer";
import { HeroSection } from "./components/HeroSection";
import { BenefitsRow } from "./components/BenefitsRow";
import "./HomePage.css";

export function HomePage() {
  return (
    <div className="page" id="home">
      <Header />

      <main>
        <HeroSection />
        <BenefitsRow />
      </main>

      <Footer />
    </div>
  );
}
