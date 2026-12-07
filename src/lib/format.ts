export const euro = (n: number) =>
  n.toLocaleString("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export const number = (n: number) => n.toLocaleString("nl-NL");

// Call this on the server only (getStaticProps / getServerSideProps) and pass the string as a prop.
// Formatting again in the browser could give a different string (other time zone or ICU version)
// → hydration mismatch. The fixed time zone makes the output the same on every server.
export const dateTime = (date: Date | string) =>
  new Date(date).toLocaleString("nl-NL", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Amsterdam",
  });
