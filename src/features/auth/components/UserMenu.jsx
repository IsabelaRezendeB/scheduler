import { useEffect, useRef, useState } from "react";
import { LuLogOut, LuSettings, LuUserRound } from "react-icons/lu";
import { Link } from "react-router";
import { Tooltip } from "../../../components/ui/tooltip/Tooltip";
import { getRoleLabel } from "../utils/roles";
import "./UserMenu.css";

// Icon button in the header that opens a dropdown with the logged user, the settings link and logout
export function UserMenu({ user, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  // Closes on a click outside the menu or on the Esc key
  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event) {
      if (!menuRef.current.contains(event.target)) setIsOpen(false);
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="user-menu" ref={menuRef}>
      <Tooltip label="Menu do usuário" align="end">
        <button
          className="user-menu__trigger"
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-controls="user-menu-dropdown"
          aria-label="User menu"
        >
          <LuUserRound aria-hidden="true" />
        </button>
      </Tooltip>

      {isOpen && (
        <div id="user-menu-dropdown" className="user-menu__dropdown">
          <div className="user-menu__info">
            <div className="user-menu__name-row">
              <strong className="user-menu__name" title={user.name}>
                {user.name}
              </strong>
              <span className="user-menu__role">{getRoleLabel(user.role)}</span>
            </div>
          </div>

          <Link className="user-menu__link" to="/settings">
            <LuSettings aria-hidden="true" />
            Configurações
          </Link>

          <div className="user-menu__actions">
            <button className="user-menu__logout" type="button" onClick={onLogout}>
              <LuLogOut aria-hidden="true" />
              Sair
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
