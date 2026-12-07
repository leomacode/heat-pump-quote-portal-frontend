import Head from "next/head";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { GetStaticProps, InferGetStaticPropsType } from "next";
import styles from "@/styles/Home.module.css";
import { euro } from "@/lib/format";

type Product = { slug: string; name: string; fromPriceEur: number };

export const getStaticProps = (async () => {
  console.log("getStaticProps ran"); // shows in the TERMINAL, not the browser
  const products: Product[] = [
    { slug: "hybride", name: "Hybride warmtepomp (demo)", fromPriceEur: 4500 },
    {
      slug: "all-electric",
      name: "All-electric warmtepomp (demo)",
      fromPriceEur: 9000,
    },
  ];
  return {
    props: { products },
    revalidate: 30, // ISR: regenerate at most every 30 seconds
  };
}) satisfies GetStaticProps;

const STEPS = [
  { title: "Vertel over uw woning", text: "Woningtype, oppervlakte en gasverbruik. Drie vragen, meer niet." },
  { title: "Zie direct uw indicatie", text: "U krijgt meteen een passende warmtepomp en een geschatte prijs." },
  { title: "Plan een gesprek", text: "Wilt u verder? Een adviseur kijkt met u mee. Vrijblijvend." },
];

export default function Home({
  products,
}: InferGetStaticPropsType<typeof getStaticProps>) {
  // localStorage only exists in the browser, so read it after mount:
  // the server HTML and the first client render both have `null` → no hydration mismatch.
  const [lastQuoteId, setLastQuoteId] = useState<string | null>(null);
  useEffect(() => {
    try {
      setLastQuoteId(localStorage.getItem("lastQuoteId"));
    } catch {
      // storage blocked (e.g. strict privacy settings): just don't show the card
    }
  }, []);

  return (
    <>
      <Head>
        <title>Warmtepomp advies voor uw huis | WarmtepompDemo</title>
        <meta
          name="description"
          content="Beantwoord drie vragen en zie direct welke warmtepomp bij uw woning past. Demo met fictieve prijzen."
        />
      </Head>

      <section className={styles.hero}>
        <p className="eyebrow">Gratis warmtepomp-advies</p>
        <h1 className={styles.heroTitle}>Is een warmtepomp iets voor uw huis?</h1>
        <p className={styles.lead}>
          Beantwoord drie korte vragen en zie direct welke warmtepomp bij uw woning past en wat
          die ongeveer kost.
        </p>
        <Link href="/advies" className="btn btn-lg">
          Start gratis advies
        </Link>
        <p className={styles.reassurance}>Duurt 2 minuten · geen account nodig</p>
      </section>

      {lastQuoteId && (
        <aside className={styles.lastQuote} aria-label="Eerdere offerte">
          <p>U heeft eerder een offerte berekend.</p>
          <Link href={`/offerte/${lastQuoteId}`}>Uw laatste offerte bekijken →</Link>
        </aside>
      )}

      <section id="hoe-werkt-het" className={styles.section}>
        <h2>Hoe werkt het?</h2>
        <ol className={styles.steps}>
          {STEPS.map((s) => (
            <li key={s.title}>
              <h3>{s.title}</h3>
              <p className="muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.section}>
        <h2>Onze warmtepompen</h2>
        <ul className={styles.products}>
          {products.map((p) => (
            <li key={p.slug} className={styles.product}>
              <h3>{p.name}</h3>
              <p className={styles.price}>
                <span className="muted">vanaf</span> {euro(p.fromPriceEur)}
              </p>
              <span className="badge badge-notice">Fictieve prijs</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.ctaBand}>
        <h2>Benieuwd wat het voor uw huis betekent?</h2>
        <p>Ontdek in 2 minuten welke warmtepomp past.</p>
        <Link href="/advies" className="btn btn-lg">
          Start gratis advies
        </Link>
      </section>
    </>
  );
}
