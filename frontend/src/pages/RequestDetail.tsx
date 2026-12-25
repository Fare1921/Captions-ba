
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import StatusBadge from "../components/StatusBadge";
import UploadSubtitle from "../components/UploadSubtitle";
import useLanguage from "../hooks/useLanguage";
import useUser from "../hooks/useUser";
import type { CaptionRequest, Subtitle } from "../types";

const TEXT = {
  bs: {
    loading: "Učitavanje...",
    notFound: "Zahtjev nije pronađen.",
    loadError: "Zahtjev se ne može učitati.",
    takeError: "Preuzimanje zahtjeva nije uspjelo. Pokušaj ponovo.",
    deleteError: "Brisanje zahtjeva nije uspjelo. Pokušaj ponovo.",
    confirmDelete: "Sigurno želiš obrisati ovaj zahtjev?",
    video: "Video",
    language: "Jezik",
    requestedBy: "Traži",
    note: "Napomena",
    take: "Preuzimam ovaj zahtjev",
    delete: "Obriši",
    back: "← Nazad na listu",
    subtitles: "Titlovi",
    watch: "Gledaj s titlom",
    noSubtitles: "Još nema titlova.",
  },
  en: {
    loading: "Loading...",
    notFound: "Request not found.",
    loadError: "The request could not be loaded.",
    takeError: "Could not take this request. Please try again.",
    deleteError: "Could not delete this request. Please try again.",
    confirmDelete: "Are you sure you want to delete this request?",
    video: "Video",
    language: "Language",
    requestedBy: "Requested by",
    note: "Note",
    take: "I will do this one",
    delete: "Delete",
    back: "← Back to the list",
    subtitles: "Subtitles",
    watch: "Watch with captions",
    noSubtitles: "No subtitles yet.",
  },
};

export default function RequestDetail() {
  const { id } = useParams();
  const { user } = useUser();
  const { lang } = useLanguage();
  const t = TEXT[lang];
  const navigate = useNavigate();

  const [request, setRequest] = useState<CaptionRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<
    "notFound" | "loadError" | "takeError" | "deleteError" | null
  >(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchRequest = async () => {
      setLoading(true);
      setRequest(null);
      setError(null);

      try {
        const res = await fetch(`/api/requests/${id}`);

        if (res.status === 404 || res.status === 400) {
          if (active) setError("notFound");
          return;
        }

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data: CaptionRequest = await res.json();

        if (active) setRequest(data);
      } catch {
        if (active) setError("loadError");
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchRequest();

    return () => {
      active = false;
    };
  }, [id]);

  const takeRequest = async () => {
    if (!request || busy) return;

    setBusy(true);
    setError(null);

    try {
      const res = await fetch(`/api/requests/${request.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "in_progress" }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      setRequest({ ...request, status: "in_progress" });
    } catch {
      setError("takeError");
    } finally {
      setBusy(false);
    }
  };

  const deleteRequest = async () => {
    if (!request || !user || busy || !confirm(t.confirmDelete)) return;

    setBusy(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/requests/${request.id}?userId=${user.id}`,
        { method: "DELETE" }
      );

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      navigate("/requests");
    } catch {
      setError("deleteError");
    } finally {
      setBusy(false);
    }
  };

  // A volunteer sent a subtitle: show it and mark the request as done.
  const handleUploaded = (subtitle: Subtitle) => {
    setRequest((current) =>
      current
        ? {
            ...current,
            status: "done",
            subtitles: [...(current.subtitles ?? []), subtitle],
          }
        : current
    );
  };

  const isOwner = user?.id === request?.requesterId;
  const isVolunteer = user?.role === "volunteer";

  return (
    <section className="card" style={{ overflowWrap: "anywhere" }}>
      {loading && <p role="status">{t.loading}</p>}

      {request && (
        <>
          <StatusBadge status={request.status} />

          <h1>{request.title}</h1>

          <p>
            {t.video}: <a href={request.videoUrl}>{request.videoUrl}</a>
          </p>

          <p>
            {t.language}: {request.language.toUpperCase()} ·{" "}
            {t.requestedBy}: {request.requester.name}
          </p>

          {request.note && <p>{t.note}: {request.note}</p>}

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              marginTop: 24,
            }}
          >
            {isVolunteer && request.status === "open" && (
              <button
                type="button"
                disabled={busy}
                onClick={takeRequest}
              >
                {t.take}
              </button>
            )}

            {isOwner && (
              <button
                type="button"
                className="danger"
                disabled={busy}
                onClick={deleteRequest}
              >
                {t.delete}
              </button>
            )}
          </div>

          <h2 style={{ marginTop: 32 }}>{t.subtitles}</h2>

          {request.subtitles && request.subtitles.length > 0 ? (
            <ul>
              {request.subtitles.map((subtitle) => (
                <li key={subtitle.id}>
                  {subtitle.language.toUpperCase()}
                  {subtitle.volunteer &&
                    ` · ${subtitle.volunteer.name}`}{" "}
                  · <Link to={`/watch/${subtitle.id}`}>{t.watch}</Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>{t.noSubtitles}</p>
          )}

          {isVolunteer && (
            <UploadSubtitle
              requestId={request.id}
              onUploaded={handleUploaded}
            />
          )}
        </>
      )}

      {error && (
        <p className="error" role="alert">
          {t[error]}
        </p>
      )}

      <p style={{ marginTop: 24 }}>
        <Link to="/requests">{t.back}</Link>
      </p>
    </section>
  );
}
