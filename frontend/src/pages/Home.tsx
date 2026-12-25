import { Link } from "react-router";
import useLanguage from "../hooks/useLanguage";
import styles from "./Home.module.css";
 
const TEXT = {
  bs: {
    eyebrow: "Pristupačnost za gluhe i nagluhe",
    title: "Svaki lokalni video zaslužuje titl.",
    lead: "Captions.ba povezuje gluhe i nagluhe osobe s volonterima koji prave titlove za predavanja, vijesti i YouTube videe na našem jeziku.",
    start: "Kreni",
    demo: "Primjer: najava filma Sintel s bosanskim titlom",
    how: "Kako radi",
    steps: [
      { title: "Postavi zahtjev", text: "Zalijepi link predavanja, vijesti ili YouTube videa koji nema titl." },
      { title: "Volonter napravi titl", text: "Volonteri iz zajednice prepišu govor i pošalju .srt fajl." },
      { title: "Gledaj s titlom", text: "Video se pušta s titlom odmah u browseru." },
    ],
  },
  en: {
    eyebrow: "Accessibility for deaf and hard-of-hearing people",
    title: "Every local video deserves captions.",
    lead: "Captions.ba connects deaf and hard-of-hearing people with volunteers who create subtitles for local lectures, news and YouTube videos.",
    start: "Get started",
    demo: "Example: the Sintel film trailer with English captions",
    how: "How it works",
    steps: [
      { title: "Post a request", text: "Paste a link to a lecture, news clip or YouTube video without subtitles." },
      { title: "A volunteer writes subtitles", text: "Community volunteers transcribe the speech and upload an .srt file." },
      { title: "Watch with captions", text: "The video plays with captions right in the browser." },
    ],
  },
};
 
export default function Home() {
  const { lang } = useLanguage();
  const t = TEXT[lang];
 
  return (
    <>
      <section className={styles.hero}>
        <div>
          <p className={styles.eyebrow}>{t.eyebrow}</p>
          <h1 className={styles.title}>{t.title}</h1>
          <p className={styles.lead}>{t.lead}</p>
          <Link to="/login" className="button">
            {t.start}
          </Link>
        </div>

        {/* Demo video with captions. <track> is plain HTML: the browser shows the .vtt captions itself.
            key={lang} makes React create the video again when the language changes, so the right track is on. */}
        <figure className={styles.demo}>
          <video key={lang} className={styles.video} controls preload="metadata">
            <source src="https://media.w3.org/2010/05/sintel/trailer.mp4" type="video/mp4" />
            <track kind="captions" src="/demo/sintel-bs.vtt" srcLang="bs" label="Bosanski" default={lang === "bs"} />
            <track kind="captions" src="/demo/sintel-en.vtt" srcLang="en" label="English" default={lang === "en"} />
          </video>
          <figcaption className={styles.demoCaption}>{t.demo}</figcaption>
        </figure>
      </section>
 
      <section>
        <h2>{t.how}</h2>
        <ol className={styles.steps}>
          {t.steps.map((step, index) => (
            <li key={index} className="card">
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
 