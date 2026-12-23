import { Link } from "react-router";
import useLanguage from "../hooks/useLanguage";
import type { CaptionRequest } from "../types";
import StatusBadge from "./StatusBadge";
import styles from "./RequestCard.module.css";

const TEXT = {
  bs: { lecture: "Predavanje", news: "Vijesti", youtube: "YouTube", language: "Jezik", requester: "Zahtjev šalje" },
  en: { lecture: "Lecture", news: "News", youtube: "YouTube", language: "Language", requester: "Requested by" },
};

export default function RequestCard({ request }: { request: CaptionRequest }) {
  const { lang } = useLanguage();
  const t = TEXT[lang];
  const created = new Date(request.createdAt);
  const date = lang === "bs"
    ? `${created.getDate()}. ${created.getMonth() + 1}. ${created.getFullYear()}.`
    : created.toLocaleDateString("en-GB", { dateStyle: "medium" });

  return (
    <li className={`card ${styles.card}`}>
      <header className={styles.header}>
        <h2 className={styles.title}>
          <Link to={`/requests/${request.id}`}>{request.title}</Link>
        </h2>
        <StatusBadge status={request.status} />
      </header>
      <p>{t[request.category]} · {t.language}: {request.language}</p>
      <footer className={styles.footer}>
        <span>{t.requester} {request.requester.name}</span>
        <time dateTime={request.createdAt}>{date}</time>
      </footer>
    </li>
  );
}
