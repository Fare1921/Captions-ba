import { Link } from "react-router";
import styles from "./Navbar.module.css";
 
export default function Navbar() {
  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Glavna navigacija">
        <Link to="/" className={styles.logo}>
          <span className={styles.logoMark} aria-hidden="true">
            CC
          </span>
          Captions.ba
        </Link>
        <div className={styles.links}>
          <Link to="/">Početna</Link>
        </div>
      </nav>
    </header>
  );
}
 