import { useState } from "react";
import { Header } from "../../components/layout/header/Header";
import { Footer } from "../../components/layout/footer/Footer";
import { Button } from "../../components/ui/button/Button";
import { HeroSection } from "./components/HeroSection";
import { BenefitsRow } from "./components/BenefitsRow";
import { UserMenu } from "../../features/auth/components/UserMenu";
import { clearSession, getSessionUser } from "../../features/auth/utils/session";
import "./HomePage.css";

export function HomePage() {
  const [user, setUser] = useState(getSessionUser);

  // Stays on the home page, which switches back to the guest buttons
  function handleLogout() {
    clearSession();
    setUser(null);
  }

  return (
    <div className="page" id="home">
      <Header>
        {user ? (
          <UserMenu user={user} onLogout={handleLogout} />
        ) : (
          <>
            <Button variant="text" to="/login">
              Entre
            </Button>
            <Button size="small" to="/signup">
              Cadastre-se
            </Button>
          </>
        )}
      </Header>

      <main>
        <HeroSection />
        <BenefitsRow />
      </main>

      <Footer />
    </div>
  );
}
