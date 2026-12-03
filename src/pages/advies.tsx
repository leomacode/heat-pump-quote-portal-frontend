import { useRouter } from "next/router";
import { useEffect, useState, type FormEvent } from "react";

const HOUSE_TYPES = [
  "appartement",
  "rijwoning",
  "twee-onder-een-kap",
  "vrijstaand",
] as const;

export default function AdvicePage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted || !router.isReady) {
    return (
      <main>
        <h1>Warmtepomp advies</h1>
        <p>Laden…</p>
      </main>
    );
  }

  const houseType = String(router.query.houseType ?? "");
  const floorArea = String(router.query.floorArea ?? "");
  // The URL is user input: ignore a bad step, and don't allow skipping steps that are not answered yet.
  const requested = Number(router.query.step ?? 1);
  const maxStep = !houseType ? 1 : !floorArea ? 2 : 3;
  const step = Number.isInteger(requested) && requested >= 1 && requested <= maxStep ? requested : 1;

  // Save the answer in the current history entry first (replace), then add the next step (push),
  // so the browser back button returns to a URL that still holds the answer.
  const goTo = async (nextStep: number, extra: Record<string, string>) => {
    const query = { ...router.query, ...extra };
    await router.replace({ query });
    return router.push({ query: { ...query, step: nextStep } });
  };

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const data = new FormData(e.currentTarget);

    if (step === 1) {
      const value = String(data.get("houseType") ?? "");
      if (!value) return setError("Kies een woningtype.");
      return goTo(2, { houseType: value });
    }
    if (step === 2) {
      const value = Number(data.get("floorArea"));
      if (!Number.isInteger(value) || value <= 0)
        return setError("Vul een geldig aantal m² in.");
      return goTo(3, { floorArea: String(value) });
    }

    // step 3: submit to the API route
    const gasUsage = Number(data.get("gasUsage"));
    if (!Number.isInteger(gasUsage) || gasUsage < 0)
      return setError("Vul een geldig gasverbruik in.");
    setSubmitting(true);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          houseType,
          floorArea: Number(floorArea),
          gasUsage,
        }),
      });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const quote: { id: string } = await res.json();
      await router.push(`/offerte/${quote.id}`);
    } catch {
      setError("Er ging iets mis. Probeer het opnieuw.");
      setSubmitting(false);
    }
  }

  return (
    <main>
      <h1>Warmtepomp advies</h1>
      <p>Stap {step} van 3</p>

      <form onSubmit={handleSubmit} noValidate>
        {step === 1 && (
          <fieldset>
            <legend>Wat voor woning heeft u?</legend>
            {HOUSE_TYPES.map((t) => (
              <label key={t} style={{ display: "block" }}>
                <input
                  type="radio"
                  name="houseType"
                  value={t}
                  defaultChecked={houseType === t}
                />{" "}
                {t}
              </label>
            ))}
          </fieldset>
        )}

        {step === 2 && (
          <label>
            Woonoppervlakte (m²)
            <input
              name="floorArea"
              type="number"
              min={1}
              defaultValue={floorArea}
            />
          </label>
        )}

        {step === 3 && (
          <label>
            Gasverbruik per jaar (m³)
            <input name="gasUsage" type="number" min={0} />
          </label>
        )}

        {error && <p role="alert">{error}</p>}

        {step > 1 && (
          <button type="button" onClick={() => router.back()}>
            Vorige
          </button>
        )}
        <button type="submit" disabled={submitting}>
          {step < 3 ? "Volgende" : submitting ? "Bezig…" : "Bekijk offerte"}
        </button>
      </form>
    </main>
  );
}
