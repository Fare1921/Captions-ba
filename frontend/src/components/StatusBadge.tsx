import useLanguage from "../hooks/useLanguage";
import type { Lang, RequestStatus } from "../types";
import styles from "./StatusBadge.module.css";

const TEXT: Record<Lang, Record<RequestStatus, string>> = {
  bs: { open: "Otvoren", in_progress: "U izradi", done: "Gotov" },
  en: { open: "Open", in_progress: "In progress", done: "Done" },
};

export default function StatusBadge({ status }: { status: RequestStatus }) {
  const { lang } = useLanguage();

  return <span className={`${styles.badge} ${styles[status]}`}>{TEXT[lang][status]}</span>;
}
