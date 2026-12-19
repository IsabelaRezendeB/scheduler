import { useCallback, useEffect, useState } from "react";
import { LuArrowLeft, LuLock, LuShieldCheck, LuUserRound } from "react-icons/lu";
import { Link, useNavigate } from "react-router";
import { Header } from "../../components/layout/header/Header";
import { Toast } from "../../components/ui/toast/Toast";
import { Tooltip } from "../../components/ui/tooltip/Tooltip";
import { UserMenu } from "../../features/auth/components/UserMenu";
import { getRoleLabel } from "../../features/auth/utils/roles";
import { clearSession, getSessionUser, saveSessionUser } from "../../features/auth/utils/session";
import { PasswordForm } from "../../features/settings/components/PasswordForm";
import { PermissionsPanel } from "../../features/settings/components/PermissionsPanel";
import { ProfileForm } from "../../features/settings/components/ProfileForm";
import { SettingsNav } from "../../features/settings/components/SettingsNav";
import "./SettingsPage.css";

const ACCOUNT_SECTIONS = [
  { id: "account", label: "Dados da conta", Icon: LuUserRound },
  { id: "password", label: "Alterar senha", Icon: LuLock },
];

const PROFESSIONAL_SECTIONS = [
  ...ACCOUNT_SECTIONS,
  { id: "permissions", label: "Permissões", Icon: LuShieldCheck },
];

export function SettingsPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getSessionUser);
  const [toast, setToast] = useState(null);
  const isProfessional = user.role === "professional";
  const sections = isProfessional ? PROFESSIONAL_SECTIONS : ACCOUNT_SECTIONS;
  const [activeSectionId, setActiveSectionId] = useState(sections[0].id);

  // Highlights in the menu the section being read; the last one wins when the page hits the bottom
  useEffect(() => {
    function handleScroll() {
      const isAtBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      // A section counts as current once it reaches the spot where the menu scrolls it to (CSS scroll-margin-top)
      const passedSections = sections.filter(({ id }) => {
        const section = document.getElementById(id);
        const offset = parseFloat(getComputedStyle(section).scrollMarginTop) + 10;
        return section.getBoundingClientRect().top <= offset;
      });
      const current = isAtBottom ? sections.at(-1) : (passedSections.at(-1) ?? sections[0]);
      setActiveSectionId(current.id);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [sections]);

  // Scrolls to the section and moves the keyboard focus there
  function handleSelectSection(id) {
    const section = document.getElementById(id);
    section.scrollIntoView({ behavior: "smooth", block: "start" });
    section.focus({ preventScroll: true });
    setActiveSectionId(id);
  }

  // The id remounts the toast, restarting its timer even when the text repeats
  function showToast(text) {
    setToast({ id: Date.now(), text });
  }

  const closeToast = useCallback(() => setToast(null), []);

  // Keeps the session in sync so the new name shows up everywhere
  function handleProfileSaved(updatedUser) {
    saveSessionUser(updatedUser);
    setUser(updatedUser);
    showToast("Dados da conta atualizados.");
  }

  function handleRolesSaved(updatedUsers) {
    showToast(
      updatedUsers.length === 1
        ? `${updatedUsers[0].name} agora é ${getRoleLabel(updatedUsers[0].role).toLowerCase()}.`
        : "Permissões atualizadas."
    );
  }

  function handleLogout() {
    clearSession();
    navigate("/");
  }

  return (
    <div className="settings-page">
      {toast && <Toast key={toast.id} message={toast.text} onClose={closeToast} />}

      <Header brandTo="/calendar">
        <UserMenu user={user} onLogout={handleLogout} />
      </Header>

      <main className="settings-page__content">
        <header className="settings-page__intro">
          <div className="settings-page__title-row">
            <Tooltip label="Voltar" align="start">
              <Link className="settings-page__back" to="/calendar" aria-label="Back to calendar">
                <LuArrowLeft aria-hidden="true" />
              </Link>
            </Tooltip>
            <h1>Configurações</h1>
          </div>
          <p>
            {isProfessional
              ? "Gerencie os dados da sua conta e as permissões dos usuários."
              : "Gerencie os dados da sua conta."}
          </p>
        </header>

        <div className="settings-page__layout">
          <SettingsNav
            sections={sections}
            activeId={activeSectionId}
            onSelect={handleSelectSection}
          />

          <div className="settings-page__sections">
            <div id="account" className="settings-page__section" tabIndex={-1}>
              <ProfileForm user={user} onSaved={handleProfileSaved} />
            </div>

            <div id="password" className="settings-page__section" tabIndex={-1}>
              <PasswordForm email={user.email} onSaved={() => showToast("Senha alterada.")} />
            </div>

            {isProfessional && (
              <div id="permissions" className="settings-page__section" tabIndex={-1}>
                <PermissionsPanel email={user.email} onSaved={handleRolesSaved} />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
