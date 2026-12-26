import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import useLanguage from "../hooks/useLanguage";
import useUser from "../hooks/useUser";

const TEXT = {
  bs: {
    loginFirst: "Za novi zahtjev se prvo",
    login: "prijavi",
    volunteerOnly: "Volonteri ne postavljaju zahtjeve, nego prave titlove.",
    seeRequests: "Pogledaj zahtjeve",
    titleError: "Naslov mora imati najmanje 3 znaka.",
    urlError: "Link videa mora počinjati s http.",
    failed: "Zahtjev nije sačuvan. Pokušaj ponovo.",
    heading: "Novi zahtjev za titl",
    title: "Naslov videa",
    videoUrl: "Link videa (YouTube ili MP4)",
    category: "Vrsta",
    lecture: "Predavanje",
    news: "Vijesti",
    language: "Jezik titla",
    bosnian: "Bosanski",
    english: "Engleski",
    note: "Napomena (nije obavezno)",
    submit: "Pošalji zahtjev",
    submitting: "Šaljem...",
  },
  en: {
    loginFirst: "To post a request, first",
    login: "log in",
    volunteerOnly: "Volunteers do not post requests, they create subtitles.",
    seeRequests: "See requests",
    titleError: "Title must have at least 3 characters.",
    urlError: "Video link must start with http.",
    failed: "The request was not saved. Please try again.",
    heading: "New subtitle request",
    title: "Video title",
    videoUrl: "Video link (YouTube or MP4)",
    category: "Type",
    lecture: "Lecture",
    news: "News",
    language: "Subtitle language",
    bosnian: "Bosnian",
    english: "English",
    note: "Note (optional)",
    submit: "Send request",
    submitting: "Sending...",
  },
};

export default function NewRequest() {
  const { user } = useUser();
  const { lang } = useLanguage();
  const t = TEXT[lang];
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [category, setCategory] = useState("lecture");
  const [language, setLanguage] = useState("bs");
  const [note, setNote] = useState("");
  const [error, setError] = useState<"titleError" | "urlError" | "failed" | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    return (
      <p>
        {t.loginFirst} <Link to="/login">{t.login}</Link>.
      </p>
    );
  }

  if (user.role === "volunteer") {
    return (
      <p>
        {t.volunteerOnly} <Link to="/requests">{t.seeRequests}</Link>
      </p>
    );
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError("titleError");
      return;
    }
    if (!videoUrl.startsWith("http")) {
      setError("urlError");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, videoUrl, category, language, note, requesterId: user.id }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const created: { id: number } = await res.json();
      navigate(`/requests/${created.id}`);
    } catch {
      setError("failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card" style={{ maxWidth: 640, margin: "0 auto" }}>
      <h1>{t.heading}</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="title">{t.title}</label>
        <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />

        <label htmlFor="videoUrl" style={{ marginTop: 16 }}>{t.videoUrl}</label>
        <input id="videoUrl" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} />

        <label htmlFor="category" style={{ marginTop: 16 }}>{t.category}</label>
        <select id="category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="lecture">{t.lecture}</option>
          <option value="news">{t.news}</option>
          <option value="youtube">YouTube</option>
        </select>

        <label htmlFor="language" style={{ marginTop: 16 }}>{t.language}</label>
        <select id="language" value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="bs">{t.bosnian}</option>
          <option value="en">{t.english}</option>
        </select>

        <label htmlFor="note" style={{ marginTop: 16 }}>{t.note}</label>
        <textarea id="note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />

        {error && <p className="error" role="alert">{t[error]}</p>}

        <button type="submit" disabled={submitting} style={{ marginTop: 24 }}>
          {submitting ? t.submitting : t.submit}
        </button>
      </form>
    </section>
  );
}
