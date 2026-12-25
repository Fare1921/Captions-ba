import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import useLanguage from "../hooks/useLanguage";
import useUser from "../hooks/useUser";
import type { Role, User } from "../types";
 
const TEXT = {
  bs: {
    title: "Dobro došli",
    name: "Ime",
    role: "Uloga",
    viewer: "Trebam titlove",
    volunteer: "Volonter sam, pravim titlove",
    nameError: "Ime mora imati bar 2 slova.",
    failed: "Prijava nije uspjela. Da li je backend pokrenut?",
    submit: "Nastavi",
    submitting: "Prijava...",
  },
  en: {
    title: "Welcome",
    name: "Name",
    role: "Role",
    viewer: "I need subtitles",
    volunteer: "I am a volunteer, I create subtitles",
    nameError: "Name must have at least 2 letters.",
    failed: "Login failed. Is the backend running?",
    submit: "Continue",
    submitting: "Logging in...",
  },
};
 
export default function Login() {
  const { setUser } = useUser();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>("viewer");
  // Keep only which error it is; the text is picked in the chosen language when shown.
  const [error, setError] = useState<"" | "nameError" | "failed">("");
  const [submitting, setSubmitting] = useState(false);
  const t = TEXT[lang];
 
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("nameError");
      return;
    }
 
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, role }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const user: User = await res.json();
      setUser(user);
      navigate("/profile");
    } catch {
      setError("failed");
    } finally {
      setSubmitting(false);
    }
  };
 
  return (
    <section className="card" style={{ maxWidth: 480, margin: "0 auto" }}>
      <h1>{t.title}</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="name">{t.name}</label>
        <input id="name" value={name} onChange={(e) => setName(e.target.value)} />
 
        <label htmlFor="role" style={{ marginTop: 16 }}>
          {t.role}
        </label>
        <select id="role" value={role} onChange={(e) => setRole(e.target.value as Role)}>
          <option value="viewer">{t.viewer}</option>
          <option value="volunteer">{t.volunteer}</option>
        </select>
 
        {error && (
          <p className="error" role="alert">
            {t[error]}
          </p>
        )}
 
        <button type="submit" disabled={submitting} style={{ marginTop: 24, width: "100%" }}>
          {submitting ? t.submitting : t.submit}
        </button>
      </form>
    </section>
  );
}
 