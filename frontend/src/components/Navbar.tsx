import { Link, useNavigate } from "react-router";
import useLanguage from "../hooks/useLanguage";
import useUser from "../hooks/useUser";
import styles from "./Navbar.module.css";
 
const TEXT = {
  bs: { nav: "Glavna navigacija", requests: "Zahtjevi", login: "Prijava", logout: "Odjava", switchTo: "EN" },
  en: { nav: "Main navigation", requests: "Requests", login: "Log in", logout: "Log out", switchTo: "BS" },
};
 
export default function Navbar() {
  const { user, setUser } = useUser();
  const { lang, setLang } = useLanguage();
  const navigate = useNavigate();
  const t = TEXT[lang];
 
  const handleLogout = () => {
    setUser(null);
    navigate("/");
  };
 
  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label={t.nav}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoMark} aria-hidden="true">
            CC
          </span>
          Captions.ba
        </Link>
        <div className={styles.links}>
          <Link to="/requests">{t.requests}</Link>
          {user ? (
            <>
              <Link to="/profile">{user.name}</Link>
              <button type="button" className="secondary" onClick={handleLogout}>
                {t.logout}
              </button>
            </>
          ) : (
            <Link to="/login">{t.login}</Link>
          )}
          <button
            type="button"
            className="secondary"
            onClick={() => setLang(lang === "bs" ? "en" : "bs")}
            aria-label={lang === "bs" ? "Switch to English" : "Prebaci na bosanski"}
          >
            {t.switchTo}
          </button>
        </div>
      </nav>
    </header>
  );
}
 