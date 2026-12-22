import { Link } from "react-router";
import useLanguage from "../hooks/useLanguage";
import useUser from "../hooks/useUser";
 
const TEXT = {
  bs: {
    notLoggedIn: "Nisi prijavljen.",
    login: "Prijavi se",
    hello: "Zdravo",
    role: "Uloga",
    volunteer: "Volonter",
    viewer: "Korisnik koji traži titlove",
    requests: "Pogledaj zahtjeve",
  },
  en: {
    notLoggedIn: "You are not logged in.",
    login: "Log in",
    hello: "Hello",
    role: "Role",
    volunteer: "Volunteer",
    viewer: "Person who needs subtitles",
    requests: "See requests",
  },
};
 
export default function Profile() {
  const { user } = useUser();
  const { lang } = useLanguage();
  const t = TEXT[lang];
 
  if (!user) {
    return (
      <p>
        {t.notLoggedIn} <Link to="/login">{t.login}</Link>.
      </p>
    );
  }
 
  return (
    <section>
      <h1>
        {t.hello}, {user.name}
      </h1>
      <p>
        {t.role}: {user.role === "volunteer" ? t.volunteer : t.viewer}
      </p>
      <Link to="/requests">{t.requests}</Link>
    </section>
  );
}
 