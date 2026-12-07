import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import styles from "@/styles/Advies.module.css";
import { HOUSE_TYPES } from "@/lib/houseTypes";

const STEP_NAMES = ["Woning", "Oppervlakte", "Gasverbruik"];

// Realistic upper limits for a home, checked here so the visitor gets a clear message
// instead of a vague error after Django rejects the value.
const MAX_FLOOR_AREA = 2000; // m²
const MAX_GAS_USAGE = 20000; // m³ per year

// Whole numbers only. Number() alone would turn "" into 0 and "1e3" into 1000.
const parseWholeNumber = (value: FormDataEntryValue | null) => {
  const text = String(value ?? "").trim();
  return /^\d+$/.test(text) ? Number(text) : NaN;
};

export default function AdvicePage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // When the step changes: clear the old error and move focus to the new step's heading,
  // so keyboard and screen-reader users land on the new question. Skip focus on the first
  // render: on page load focus should stay where the browser puts it.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const stepParam = router.isReady ? String(router.query.step ?? 1) : null;
  const previousStepParam = useRef<string | null>(null);
  useEffect(() => {
    if (stepParam === null) return;
    setError(null); // an error belongs to the step it was shown on
    if (previousStepParam.current !== null && previousStepParam.current !== stepParam) {
      headingRef.current?.focus();
    }
    previousStepParam.current = stepParam;
  }, [stepParam]);

  if (!mounted || !router.isReady) {
    return (
      <div className={styles.page}>
        <Head>
          <title>Advies | WarmtepompDemo</title>
        </Head>
        <h1>Warmtepomp advies</h1>
        <p className="muted">Laden…</p>
      </div>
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
      const value = parseWholeNumber(data.get("floorArea"));
      // NaN fails every comparison, so invalid input also lands here.
      if (!(value >= 1 && value <= MAX_FLOOR_AREA))
        return setError("Vul een heel getal in tussen 1 en 2.000 m².");
      return goTo(3, { floorArea: String(value) });
    }

    // step 3: submit to the API route
    const gasUsage = parseWholeNumber(data.get("gasUsage"));
    if (!(gasUsage >= 0 && gasUsage <= MAX_GAS_USAGE))
      return setError("Vul een heel getal in tussen 0 en 20.000 m³, bijvoorbeeld 1400.");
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
      if (!res.ok) {
        setSubmitting(false);
        // 400 = Django rejected the answers: retrying won't help, checking them might.
        return setError(
          res.status === 400
            ? "Een van uw antwoorden klopt niet. Controleer uw antwoorden."
            : res.status === 429
              ? "U heeft veel offertes aangevraagd. Probeer het over een uur opnieuw."
              : "Er ging iets mis. Probeer het opnieuw.",
        );
      }
      const quote: { id: string } = await res.json();

      // Privacy: remember only the quote id on this device, never the answers.
      // There is deliberately no public list of quotes; staff see all quotes in the Django admin.
      // The id is a random UUID, so a quote URL can't be guessed.
      try {
        localStorage.setItem("lastQuoteId", quote.id);
      } catch {
        // storage blocked (e.g. private mode): the "last quote" card just won't show
      }

      await router.push(`/offerte/${quote.id}`);
    } catch {
      // network error or Django unreachable (API route answers 502)
      setError("Er ging iets mis. Probeer het opnieuw.");
      setSubmitting(false);
    }
  }

  // Link the error message to the field, so screen readers read it with the input.
  const errorProps = error
    ? { "aria-invalid": true, "aria-describedby": "form-error" }
    : {};

  return (
    <div className={styles.page}>
      <Head>
        {/* Step in the title: tab shows progress, and screen readers announce it on navigation */}
        <title>{`Stap ${step} van 3 – Advies | WarmtepompDemo`}</title>
      </Head>
      <p className="eyebrow">Gratis advies</p>
      <h1>Warmtepomp advies</h1>
      <p className="muted">Duurt 2 minuten, geen account nodig.</p>

      <div className={styles.progress}>
        <p className={styles.progressLabel}>
          Stap {step} van 3
        </p>
        <ol className={styles.progressSteps}>
          {STEP_NAMES.map((name, i) => (
            <li
              key={name}
              aria-current={i + 1 === step ? "step" : undefined}
              data-done={i + 1 < step || undefined}
            >
              {name}
            </li>
          ))}
        </ol>
      </div>

      <form onSubmit={handleSubmit} noValidate className={styles.card}>
        {/* key={step} remounts the panel on every step → replays the fade-in */}
        <div key={step} className={styles.panel}>
          {step === 1 && (
            <fieldset aria-describedby={error ? "form-error" : undefined}>
              <legend>
                <h2 ref={headingRef} tabIndex={-1}>
                  Wat voor woning heeft u?
                </h2>
              </legend>
              <div className={styles.options}>
                {HOUSE_TYPES.map((t) => (
                  <label key={t.value} className={styles.option}>
                    <input
                      type="radio"
                      name="houseType"
                      value={t.value}
                      defaultChecked={houseType === t.value}
                    />
                    <span>
                      <span className={styles.optionLabel}>{t.label}</span>
                      <span className={styles.optionHint}>{t.hint}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {step === 2 && (
            <>
              <h2 ref={headingRef} tabIndex={-1}>
                Hoe groot is uw woning?
              </h2>
              <label>
                Woonoppervlakte (m²)
                <input
                  name="floorArea"
                  type="text" // not "number": no scroll-wheel changes, no "e"/"+"/"-"
                  inputMode="numeric" // still opens the number keyboard on phones
                  defaultValue={floorArea}
                  {...errorProps}
                />
              </label>
            </>
          )}

          {step === 3 && (
            <>
              <h2 ref={headingRef} tabIndex={-1}>
                Hoeveel gas gebruikt u?
              </h2>
              <label>
                Gasverbruik per jaar (m³)
                <input
                  name="gasUsage"
                  type="text"
                  inputMode="numeric"
                  {...errorProps}
                />
              </label>
              <p className={styles.fieldHint}>Dit staat op de jaarafrekening van uw energieleverancier.</p>
            </>
          )}
        </div>

        {error && (
          <p role="alert" id="form-error">
            {error}
          </p>
        )}

        <div className={styles.actions}>
          {step > 1 && (
            <button
              type="button"
              className="btn-secondary"
              // Not router.back(): after a shared link or new tab, "back" would leave the site.
              // The answers are in the URL, so going to the previous step loses nothing.
              onClick={() => router.push({ query: { ...router.query, step: step - 1 } })}
              disabled={submitting}
            >
              Vorige
            </button>
          )}
          <button type="submit" disabled={submitting} aria-busy={submitting}>
            {step < 3 ? "Volgende" : submitting ? "Bezig…" : "Bekijk offerte"}
          </button>
        </div>
      </form>
    </div>
  );
}
