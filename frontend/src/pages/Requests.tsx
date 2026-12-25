import { useEffect, useState } from "react";
import { Link } from "react-router";
import RequestCard from "../components/RequestCard";
import useLanguage from "../hooks/useLanguage";
import useUser from "../hooks/useUser";
import type { CaptionRequest } from "../types";
import styles from "./Requests.module.css";

const TEXT = {
  bs: {
    title: "Zahtjevi za titlove",
    newRequest: "Novi zahtjev",
    search: "Pretraga",
    searchPlaceholder: "Naslov...",
    status: "Status",
    all: "Svi",
    open: "Otvoreni",
    inProgress: "U izradi",
    done: "Gotovi",
    sort: "Sortiraj",
    newest: "Najnoviji prvo",
    oldest: "Najstariji prvo",
    loading: "Učitavanje...",
    loadError: "Zahtjevi se ne mogu učitati.",
    empty: "Nema zahtjeva za ove filtere.",
  },
  en: {
    title: "Subtitle requests",
    newRequest: "New request",
    search: "Search",
    searchPlaceholder: "Title...",
    status: "Status",
    all: "All",
    open: "Open",
    inProgress: "In progress",
    done: "Done",
    sort: "Sort",
    newest: "Newest first",
    oldest: "Oldest first",
    loading: "Loading...",
    loadError: "Requests could not be loaded.",
    empty: "No requests match these filters.",
  },
};

export default function Requests() {
  const [requests, setRequests] = useState<CaptionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<"loadError" | null>(null);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const { lang } = useLanguage();
  const { user } = useUser();
  const t = TEXT[lang];

  useEffect(() => {
    let active = true;

    const fetchRequests = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = status ? `/api/requests?status=${status}` : "/api/requests";
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: CaptionRequest[] = await res.json();
        if (active) setRequests(data);
      } catch {
        if (active) setError("loadError");
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchRequests();
    return () => {
      active = false;
    };
  }, [status]);

  const query = search.trim().toLowerCase();
  const visible = requests
    .filter((request) => request.title.toLowerCase().includes(query))
    .sort((a, b) =>
      sort === "newest" ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt),
    );

  return (
    <section>
      <div className={styles.header}>
        <h1>{t.title}</h1>
        {/* Volunteers make subtitles, they do not post requests. */}
        {user?.role !== "volunteer" && (
          <Link to="/requests/new" className="button">{t.newRequest}</Link>
        )}
      </div>

      <div className={styles.filters}>
        <div>
          <label htmlFor="search">{t.search}</label>
          <input
            id="search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
          />
        </div>
        <div>
          <label htmlFor="status">{t.status}</label>
          <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">{t.all}</option>
            <option value="open">{t.open}</option>
            <option value="in_progress">{t.inProgress}</option>
            <option value="done">{t.done}</option>
          </select>
        </div>
        <div>
          <label htmlFor="sort">{t.sort}</label>
          <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">{t.newest}</option>
            <option value="oldest">{t.oldest}</option>
          </select>
        </div>
      </div>

      {loading && <p role="status">{t.loading}</p>}
      {error && <p className="error" role="alert">{t[error]}</p>}
      {!loading && !error && visible.length === 0 && <p role="status">{t.empty}</p>}
      {!loading && !error && visible.length > 0 && (
        <ul className={styles.list}>
          {visible.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
        </ul>
      )}
    </section>
  );
}
