import Head from "next/head";
import Link from "next/link";

// Shown when a page throws on the server (e.g. Django is down while loading a quote).
export default function ServerError() {
  return (
    <div className="message-page">
      <Head>
        <title>Er ging iets mis | WarmtepompDemo</title>
      </Head>
      <p className="eyebrow">500</p>
      <h1>Er ging iets mis aan onze kant</h1>
      <p className="muted">Probeer het over een moment opnieuw.</p>
      <div className="actions">
        <button type="button" onClick={() => window.location.reload()}>
          Probeer opnieuw
        </button>
        <Link href="/" className="btn btn-secondary">
          Naar home
        </Link>
      </div>
    </div>
  );
}
