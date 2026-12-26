
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import useLanguage from "../hooks/useLanguage";
import type { Cue, Subtitle } from "../types";
import { getYoutubeId, parseSrt } from "../utils/srt";
import styles from "./Watch.module.css";

const TEXT = {
  bs: {
    notFound: "Titl nije pronađen.",
    loading: "Učitavanje...",
    pause: "Pauziraj titl",
    start: "Pokreni titl",
    restart: "Ispočetka",
    size: "Veličina titla",
    small: "Mala",
    medium: "Srednja",
    large: "Velika",
    youtubeHint:
      'Za YouTube: pusti video i u istom trenutku klikni "Pokreni titl".',
    back: "← Nazad na zahtjev",
  },
  en: {
    notFound: "Subtitle not found.",
    loading: "Loading...",
    pause: "Pause captions",
    start: "Start captions",
    restart: "Restart",
    size: "Caption size",
    small: "Small",
    medium: "Medium",
    large: "Large",
    youtubeHint:
      'For YouTube: play the video and click "Start captions" at the same moment.',
    back: "← Back to the request",
  },
};

export default function Watch() {
  const { id } = useParams();
  const playerRef = useRef<HTMLDivElement>(null);

  const [subtitle, setSubtitle] = useState<Subtitle | null>(null);
  const [cues, setCues] = useState<Cue[]>([]);
  const [error, setError] = useState("");
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [size, setSize] = useState("medium");
  const [fullscreen, setFullscreen] = useState(false);

  const { lang } = useLanguage();
  const t = TEXT[lang];

  useEffect(() => {
    const fetchSubtitle = async () => {
      try {
        const res = await fetch(`/api/subtitles/${id}`);

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data: Subtitle = await res.json();

        setSubtitle(data);
        setCues(parseSrt(data.srtText));
      } catch {
        setError("not-found");
      }
    };

    fetchSubtitle();
  }, [id]);

  // Keep fullscreen state synchronized with the browser.
  useEffect(() => {
    const handleFullscreenChange = () => {
      setFullscreen(
        document.fullscreenElement === playerRef.current
      );
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        handleFullscreenChange
      );
    };
  }, []);

  // YouTube: our own clock moves the subtitles forward 4 times per second.
  useEffect(() => {
    if (!playing) return;

    const intervalId = setInterval(() => {
      setTime((prev) => prev + 0.25);
    }, 250);

    return () => clearInterval(intervalId);
  }, [playing]);

  const toggleFullscreen = async () => {
    const player = playerRef.current;

    if (!player) return;

    try {
      if (!document.fullscreenElement) {
        await player.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  };

  if (error) return <p className="error">{t.notFound}</p>;
  if (!subtitle || !subtitle.request) return <p>{t.loading}</p>;

  const videoUrl = subtitle.request.videoUrl;
  const youtubeId = getYoutubeId(videoUrl);

  const activeCue = cues.find(
    (cue) => time >= cue.start && time < cue.end
  );

  return (
    <section>
      <h1>{subtitle.request.title}</h1>

      <div
        ref={playerRef}
        className={styles.player}
        onDoubleClick={(e) => {
          // Avoid triggering fullscreen when interacting with video controls.
          if (
            (e.target as HTMLElement).closest("button")
          ) {
            return;
          }

          void toggleFullscreen();
        }}
      >
        {youtubeId ? (
          <iframe
            className={styles.video}
            src={`https://www.youtube.com/embed/${youtubeId}`}
            title={subtitle.request.title}
            allowFullScreen
          />
        ) : (
          <video
            className={styles.video}
            src={videoUrl}
            controls
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
        )}

        <div
          className={`${styles.caption} ${styles[size]}`}
          aria-live="polite"
        >
          {activeCue && <span>{activeCue.text}</span>}
        </div>
      </div>

      <div className={styles.controls}>
        {youtubeId && (
          <>
            <button
              type="button"
              onClick={() => setPlaying((prev) => !prev)}
            >
              {playing ? t.pause : t.start}
            </button>

            <button
              type="button"
              className="secondary"
              onClick={() => {
                setTime(0);
                setPlaying(false);
              }}
            >
              {t.restart}
            </button>

            <span>{time.toFixed(1)} s</span>
          </>
        )}

        <label htmlFor="size">{t.size}</label>

        <select
          id="size"
          value={size}
          onChange={(e) => setSize(e.target.value)}
          style={{ width: "auto" }}
        >
          <option value="small">{t.small}</option>
          <option value="medium">{t.medium}</option>
          <option value="large">{t.large}</option>
        </select>

        <button
          type="button"
          className="secondary"
          onClick={toggleFullscreen}
        >
          {fullscreen ? "Exit fullscreen" : "Fullscreen"}
        </button>
      </div>

      {youtubeId && <p>{t.youtubeHint}</p>}

      <p>
        <Link to={`/requests/${subtitle.requestId}`}>{t.back}</Link>
      </p>
    </section>
  );
}
