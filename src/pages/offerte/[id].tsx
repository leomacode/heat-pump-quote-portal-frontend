import Head from "next/head";
import Link from "next/link";
import type { GetServerSideProps, InferGetServerSidePropsType } from "next";
import styles from "@/styles/Offerte.module.css";
import { dateTime, euro, number } from "@/lib/format";
import { houseTypeLabel } from "@/lib/houseTypes";

// Shape of Django's QuoteSerializer (backend/quotes/serializers.py).
type Quote = {
  id: string;
  house_type: string;
  floor_area: number;
  annual_gas_usage: number;
  estimated_price: string; // DRF sends DecimalField as a string, e.g. "15600.00"
  status: "draft" | "sent" | "accepted" | "rejected";
  created_at: string;
};

const STATUS_LABELS: Record<Quote["status"], string> = {
  draft: "Concept",
  sent: "Verstuurd",
  accepted: "Geaccepteerd",
  rejected: "Afgewezen",
};

export const getServerSideProps = (async ({ params }) => {
  const id = String(params?.id);
  // Server-side fetch: BACKEND_URL never reaches the browser.
  const res = await fetch(
    `${process.env.BACKEND_URL}/api/quotes/${encodeURIComponent(id)}/`,
    { signal: AbortSignal.timeout(10_000) },
  );
  // Django returns 404 for unknown ids and for anything that isn't a UUID.
  if (res.status === 404) return { notFound: true };
  // Any other failure throws → Next shows pages/500.tsx.
  if (!res.ok) throw new Error(`Backend error ${res.status} for quote ${id}`);
  const quote: Quote = await res.json();

  return {
    props: {
      quote,
      createdAt: dateTime(quote.created_at), // formatted on the server, see lib/format.ts
    },
  };
}) satisfies GetServerSideProps;

export default function QuotePage({
  quote,
  createdAt,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <div className={styles.page}>
      <Head>
        <title>Uw offerte | WarmtepompDemo</title>
      </Head>

      <p className="eyebrow">Uw resultaat</p>
      <h1>Uw offerte</h1>

      {/* Summary first: the answer to "what does it cost me?" before any next step. */}
      <article className={styles.summary} aria-labelledby="summary-title">
        <div className={styles.summaryHeader}>
          <h2 id="summary-title">Warmtepomp-indicatie</h2>
          <span className="badge">{STATUS_LABELS[quote.status] ?? quote.status}</span>
        </div>

        <dl className={styles.details}>
          <div>
            <dt>Geschatte prijs</dt>
            <dd className={styles.price}>{euro(Number(quote.estimated_price))}</dd>
          </div>
        </dl>

        <dl className={styles.inputs}>
          <div>
            <dt>Woningtype</dt>
            <dd>{houseTypeLabel(quote.house_type)}</dd>
          </div>
          <div>
            <dt>Woonoppervlakte</dt>
            <dd>{number(quote.floor_area)} m²</dd>
          </div>
          <div>
            <dt>Gasverbruik</dt>
            <dd>{number(quote.annual_gas_usage)} m³ per jaar</dd>
          </div>
        </dl>

        <dl className={styles.details}>
          <div>
            <dt>Referentie</dt>
            <dd className={styles.reference}>{quote.id}</dd>
          </div>
          <div>
            <dt>Aangemaakt</dt>
            <dd>{createdAt}</dd>
          </div>
        </dl>

        <p className={styles.notice}>
          <span className="badge badge-notice">Fictief</span> Deze prijs is verzonnen voor een
          demo en is geen echte offerte.
        </p>
      </article>

      <section className={styles.next} aria-labelledby="next-title">
        <h2 id="next-title">Volgende stap</h2>
        <p className="muted">
          Een adviseur bekijkt uw situatie en vertelt wat er in uw woning nodig is.
        </p>
        <div className={styles.actions}>
          {/* Disabled buttons can't be focused, so the reason is plain visible text. */}
          <button type="button" disabled>
            Plan een adviesgesprek
          </button>
          <Link href="/advies">Nieuwe berekening</Link>
        </div>
        <p className={styles.demoNote}>Demo: afspraken plannen is uitgeschakeld.</p>
      </section>
    </div>
  );
}
