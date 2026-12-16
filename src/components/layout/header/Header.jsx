import { Brand } from "../../common/brand/Brand";
import { Button } from "../../ui/button/Button";
import "./Header.css";

export function Header() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Brand />
        <nav className="header-actions" aria-label="Account navigation">
          <Button variant="text" href="#login">
            Entre
          </Button>
          <Button variant="primary" size="small" href="#signup">
            Cadastre-se
          </Button>
        </nav>
      </div>
    </header>
  );
}
