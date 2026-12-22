import { Link } from "react-router";
import useLanguage from "../hooks/useLanguage";
import useUser from "../hooks/useUser";
import styles from "./Navbar.module.css";
 
const TEXT = {
  bs: { nav: "Glavna navigacija", requests: "Zahtjevi", login: "Prijava", profile: "Moj profil", language: "Jezik" },
  en: { nav: "Main navigation", requests: "Requests", login: "Log in", profile: "My profile", language: "Language" },
};
 
export default function Navbar() {
  const { user } = useUser();
  const { lang, setLang } = useLanguage();
  const t = TEXT[lang];
 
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
          {/* Language switch: the blue pill slides under the chosen language. */}
          <div className={styles.switch} role="group" aria-label={t.language}>
            <span className={lang === "en" ? `${styles.pill} ${styles.pillRight}` : styles.pill} aria-hidden="true" />
            <button
              type="button"
              className={lang === "bs" ? `${styles.option} ${styles.active}` : styles.option}
              aria-pressed={lang === "bs"}
              onClick={() => setLang("bs")}
            >
              BS
            </button>
            <button
              type="button"
              className={lang === "en" ? `${styles.option} ${styles.active}` : styles.option}
              aria-pressed={lang === "en"}
              onClick={() => setLang("en")}
            >
              EN
            </button>
          </div>
 
          <Link to="/requests" className="button">
            {t.requests}
          </Link>
 
          {user ? (
            // Round profile icon. The name is in the label and the tooltip.
            <Link to="/profile" className={styles.avatar} aria-label={`${t.profile}: ${user.name}`} title={user.name}>
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <circle cx="12" cy="8" r="4" fill="currentColor" />
                <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="currentColor" />
              </svg>
            </Link>
          ) : (
            <Link to="/login" className="button">
              {t.login}
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
 