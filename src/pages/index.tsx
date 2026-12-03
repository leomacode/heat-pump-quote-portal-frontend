import Link from "next/link";
import type { GetStaticProps, InferGetStaticPropsType } from "next";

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
    props: { products, builtAt: new Date().toISOString() },
    revalidate: 30, // ISR: regenerate at most every 30 seconds
  };
}) satisfies GetStaticProps;

export default function Home({
  products,
  builtAt,
}: InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <main>
      <h1>Warmtepompen</h1>
      <p>Built at: {builtAt}</p>
      <ul>
        {products.map((p) => (
          <li key={p.slug}>
            {p.name}: vanaf €{p.fromPriceEur}
          </li>
        ))}
      </ul>
      <Link href="/offerte/42">Bekijk offerte 42</Link>
    </main>
  );
}
