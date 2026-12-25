
import { useState, type ChangeEvent, type FormEvent } from "react";
import useLanguage from "../hooks/useLanguage";
import useUser from "../hooks/useUser";
import type { Subtitle } from "../types";
import { parseSrt } from "../utils/srt";

const TEXT = {
  bs: {
    invalid: "Ovo nije ispravan .srt fajl.",
    failed: "Titl nije poslan. Pokušaj ponovo.",
    heading: "Pošalji titl",
    file: ".srt fajl",
    language: "Jezik titla",
    bosnian: "Bosanski",
    english: "Engleski",
    valid: "Fajl je ispravan, broj linija titla:",
    submit: "Pošalji titl",
    submitting: "Šaljem...",
  },
  en: {
    invalid: "This is not a valid .srt file.",
    failed: "The subtitle was not sent. Please try again.",
    heading: "Upload subtitles",
    file: ".srt file",
    language: "Subtitle language",
    bosnian: "Bosnian",
    english: "English",
    valid: "The file is valid, number of caption lines:",
    submit: "Upload subtitles",
    submitting: "Sending...",
  },
};

type Props = {
  requestId: number;
  onUploaded: (subtitle: Subtitle) => void;
};

export default function UploadSubtitle({ requestId, onUploaded }: Props) {
  const { user } = useUser();
  const { lang } = useLanguage();
  const t = TEXT[lang];
  const [srtText, setSrtText] = useState("");
  const [language, setLanguage] = useState("bs");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Read the chosen .srt file as text in the browser (File API).
  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    if (parseSrt(text).length === 0) {
      setError(t.invalid);
      setSrtText("");
      return;
    }
    setError("");
    setSrtText(text);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !srtText) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/requests/${requestId}/subtitles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ srtText, language, volunteerId: user.id }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      onUploaded(await res.json());
      setSrtText("");
    } catch {
      setError(t.failed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card" style={{ marginTop: 24 }}>
      <h2>{t.heading}</h2>
      <label htmlFor="srtFile">{t.file}</label>
      <input id="srtFile" type="file" accept=".srt" onChange={handleFile} />

      <label htmlFor="subLanguage" style={{ marginTop: 16 }}>
        {t.language}
      </label>
      <select
        id="subLanguage"
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
      >
        <option value="bs">{t.bosnian}</option>
        <option value="en">{t.english}</option>
      </select>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {srtText && (
        <p>
          {t.valid} {parseSrt(srtText).length}
        </p>
      )}

      <button type="submit" disabled={!srtText || submitting} style={{ marginTop: 16 }}>
        {submitting ? t.submitting : t.submit}
      </button>
    </form>
  );
}
