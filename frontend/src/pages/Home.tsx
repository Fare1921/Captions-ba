import { Link } from "react-router";
import styles from "./Home.module.css";
 
const steps = [
  { title: "Postavi zahtjev", text: "Zalijepi link predavanja, vijesti ili YouTube videa koji nema titl." },
  { title: "Volonter napravi titl", text: "Volonteri iz zajednice prepišu govor i pošalju .srt fajl." },
  { title: "Gledaj s titlom", text: "Video se pušta s titlom odmah u browseru." },
];
 
export default function Home() {
  return (
    <>
      <section className={styles.hero}>
        <p className={styles.eyebrow}>Pristupačnost za gluhe i nagluhe</p>
        <h1 className={styles.title}>Svaki lokalni video zaslužuje titl.</h1>
        <p className={styles.lead}>
          Captions.ba povezuje gluhe i nagluhe osobe s volonterima koji prave titlove za predavanja, vijesti i
          YouTube videe na našem jeziku.
        </p>
        <Link to="/" className="button">
          Kreni
        </Link>
      </section>
 
      <section>
        <h2>Kako radi</h2>
        <ol className={styles.steps}>
          {steps.map((step, index) => (
            <li key={step.title} className="card">
              <span className={styles.number}>{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
 