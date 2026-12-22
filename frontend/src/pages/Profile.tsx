import { Link, useNavigate } from "react-router";
import useLanguage from "../hooks/useLanguage";
import useUser from "../hooks/useUser";
import styles from "./Profile.module.css";
 
const TEXT = {
  bs: {
    notLoggedIn: "Nisi prijavljen.",
    login: "Prijavi se",
    hello: "Zdravo",
    role: "Uloga",
    volunteer: "Volonter",
    viewer: "Korisnik koji traži titlove",
    requests: "Pogledaj zahtjeve",
    logout: "Odjava",
  },
  en: {
    notLoggedIn: "You are not logged in.",
    login: "Log in",
    hello: "Hello",
    role: "Role",
    volunteer: "Volunteer",
    viewer: "Person who needs subtitles",
    requests: "See requests",
    logout: "Log out",
  },
};
 
export default function Profile() {
  const { user, setUser } = useUser();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const t = TEXT[lang];
 
  const handleLogout = () => {
    setUser(null);
    navigate("/");
  };
 
  if (!user) {
    return (
      <p>
        {t.notLoggedIn} <Link to="/login">{t.login}</Link>.
      </p>
    );
  }
 
  return (
    <section className={`card ${styles.profile}`}>
      {/* First letter of the name in a big circle. */}
      <div className={styles.avatar} aria-hidden="true">
        {user.name.charAt(0).toUpperCase()}
      </div>
      <h1>
        {t.hello}, {user.name}
      </h1>
      <p className={styles.role}>
        {t.role}: {user.role === "volunteer" ? t.volunteer : t.viewer}
      </p>
      <div className={styles.actions}>
        <Link to="/requests" className="button">
          {t.requests}
        </Link>
        <button type="button" className="secondary" onClick={handleLogout}>
          {t.logout}
        </button>
      </div>
    </section>
  );
}
 