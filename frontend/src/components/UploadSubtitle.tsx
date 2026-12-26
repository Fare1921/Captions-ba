
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import useLanguage from "../hooks/useLanguage";
import useUser from "../hooks/useUser";
import type { Subtitle } from "../types";
import { parseSrt } from "../utils/srt";

const TEXT = {
  bs: {
    invalid: "Ovo nije ispravan .srt fajl.",
    failed: "Titl nije poslan. Pokušaj ponovo.",
    heading: "Pošalji titl",
    file: "Odaberi .srt fajl",
    choose: "Izaberi fajl",
    remove: "Ukloni fajl",
    language: "Jezik titla",
    bosnian: "Bosanski",
    english: "Engleski",
    valid: "Fajl je ispravan",
    lines: "broj linija",
    submit: "Pošalji titl",
    submitting: "Šaljem...",
  },
  en: {
    invalid: "This is not a valid .srt file.",
    failed: "The subtitle was not sent. Please try again.",
    heading: "Upload subtitles",
    file: "Choose an .srt file",
    choose: "Choose file",
    remove: "Remove file",
    language: "Subtitle language",
    bosnian: "Bosnian",
    english: "English",
    valid: "File is valid",
    lines: "lines",
    submit: "Upload subtitles",
    submitting: "Sending...",
  },
};

type Props = {
  requestId: number;
  onUploaded: (subtitle: Subtitle) => void;
};

type ErrorType = "invalid" | "failed" | "";

export default function UploadSubtitle({ requestId, onUploaded }: Props) {
  const { user } = useUser();
  const { lang } = useLanguage();
  const t = TEXT[lang];

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [srtText, setSrtText] = useState("");
  const [fileName, setFileName] = useState("");
  const [language, setLanguage] = useState("bs");
  const [error, setError] = useState<ErrorType>("");
  const [submitting, setSubmitting] = useState(false);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const text = await file.text();

    if (parseSrt(text).length === 0) {
      setError("invalid");
      setSrtText("");
      setFileName("");
      e.target.value = "";
      return;
    }

    setError("");
    setSrtText(text);
    setFileName(file.name);
  };

  const removeFile = () => {
    setSrtText("");
    setFileName("");
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!user || !srtText || submitting) return;

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch(`/api/requests/${requestId}/subtitles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          srtText,
          language,
          volunteerId: user.id,
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      onUploaded(await res.json());
      removeFile();
    } catch {
      setError("failed");
    } finally {
      setSubmitting(false);
    }
  };

  const cueCount = srtText ? parseSrt(srtText).length : 0;

  return (
    <form onSubmit={handleSubmit} className="card" style={{ marginTop: 24 }}>
      <h2>{t.heading}</h2>

      <label htmlFor="srtFile">{t.file}</label>

      <input
        ref={fileInputRef}
        id="srtFile"
        type="file"
        accept=".srt"
        onChange={handleFile}
        style={{ display: "none" }}
      />

      {!fileName ? (
        <button
          type="button"
          className="secondary"
          onClick={() => fileInputRef.current?.click()}
          style={{ marginTop: 8 }}
        >
          {t.choose}
        </button>
      ) : (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "12px 14px",
            marginTop: 8,
            border: "1px solid var(--border, #d1d5db)",
            borderRadius: 10,
            background: "var(--surface, #f8fafc)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              minWidth: 0,
            }}
          >
            <span style={{ fontSize: 24 }}>📄</span>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 600,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {fileName}
              </div>
              <small style={{ color: "var(--muted, #64748b)" }}>
                {t.valid} · {t.lines}: {cueCount}
              </small>
            </div>
          </div>

          <button
            type="button"
            onClick={removeFile}
            aria-label={t.remove}
            title={t.remove}
            style={{
              flexShrink: 0,
              padding: "6px 10px",
              borderRadius: 8,
              background: "transparent",
              color: "var(--danger, #dc2626)",
              border: "1px solid currentColor",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>
      )}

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
          {t[error]}
        </p>
      )}

      <button
        type="submit"
        disabled={!srtText || submitting}
        style={{ marginTop: 16 }}
      >
        {submitting ? t.submitting : t.submit}
      </button>
    </form>
  );
}
