import { Brand } from "../../common/brand/Brand";
import "./Header.css";

// Each page decides what goes on the right side: guest buttons, user menu or nothing
export function Header({ children }) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Brand />
        {children && <div className="header-actions">{children}</div>}
      </div>
    </header>
  );
}
