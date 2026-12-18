import { useEffect, useRef } from "react";
import "./SettingsNav.css";

// Summary of the settings sections; stays visible while the page scrolls
export function SettingsNav({ sections, activeId, onSelect }) {
  const navRef = useRef(null);

  // On small screens the menu is a horizontal bar: keep the active item in view
  useEffect(() => {
    const nav = navRef.current;
    const activeLink = nav.querySelector('[aria-current="true"]');
    if (!activeLink || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollTo({ left: activeLink.offsetLeft - 12, behavior: "smooth" });
  }, [activeId]);

  return (
    <nav ref={navRef} className="settings-nav" aria-label="Settings sections">
      <ul className="settings-nav__list">
        {sections.map(({ id, label, Icon }) => (
          <li key={id}>
            <a
              className="settings-nav__link"
              href={`#${id}`}
              onClick={(event) => {
                event.preventDefault();
                onSelect(id);
              }}
              aria-current={id === activeId ? "true" : undefined}
            >
              <Icon aria-hidden="true" />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
