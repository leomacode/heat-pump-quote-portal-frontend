import Head from "next/head";
import Link from "next/link";

// Shown for unknown URLs and when getServerSideProps returns { notFound: true },
// e.g. a quote id Django doesn't know. Give the visitor a way forward instead of a dead end.
export default function NotFound() {
  return (
    <div className="message-page">
      <Head>
        <title>Pagina niet gevonden | WarmtepompDemo</title>
      </Head>
      <p className="eyebrow">404</p>
      <h1>Deze pagina bestaat niet</h1>
      <p className="muted">
        Zocht u een offerte? Die is misschien verlopen of de link is niet compleet. Een nieuwe
        berekening duurt maar 2 minuten.
      </p>
      <div className="actions">
        <Link href="/advies" className="btn">
          Start gratis advies
        </Link>
        <Link href="/" className="btn btn-secondary">
          Naar home
        </Link>
      </div>
    </div>
  );
}
