import type { GetServerSideProps, InferGetServerSidePropsType } from "next";

type Quote = { id: string; model: string; priceEur: number };

export const getServerSideProps = (async ({ params }) => {
  const id = String(params?.id);
  console.log("getServerSideProps ran for", id); // terminal
  if (id === "missing") return { notFound: true };
  const quote: Quote = {
    id,
    model: "Hybride warmtepomp (demo)",
    priceEur: 4500,
  };
  return { props: { quote, renderedAt: new Date().toISOString() } };
}) satisfies GetServerSideProps;

export default function QuotePage({
  quote,
  renderedAt,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <main>
      <h1>Offerte {quote.id}</h1>
      <p>
        {quote.model}: €{quote.priceEur}
      </p>
      <p>Rendered at: {renderedAt}</p>

      <p>{process.env.NEXT_PUBLIC_SITE_NAME}</p>
    </main>
  );
}
