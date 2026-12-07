import Link from "next/link";
import { useRouter } from "next/router";
import type { ReactNode } from "react";
import styles from "./Layout.module.css";

// Pages that already have their own primary action: hide the header CTA there,
// so every screen has exactly one obvious next step.
// (404/500 render with pathname "/404" and "/500", also when getServerSideProps returns notFound.)
const PAGES_WITHOUT_HEADER_CTA = ["/advies", "/offerte/[id]", "/404", "/500"];

export default function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useRouter();
  const current = (path: string) => (pathname === path ? "page" : undefined);

  return (
    <>
      <a href="#main" className={styles.skipLink}>
        Naar de inhoud
      </a>

      <header className={styles.header}>
        <div className={styles.inner}>
          <Link href="/" className={styles.logo}>
            Warmtepomp<span>Demo</span>
          </Link>

          <nav aria-label="Hoofdmenu" className={styles.nav}>
            <Link href="/" aria-current={current("/")}>
              Home
            </Link>
            <Link href="/#hoe-werkt-het">Hoe werkt het</Link>
            <Link href="/advies" aria-current={current("/advies")}>
              Advies
            </Link>
          </nav>

          {!PAGES_WITHOUT_HEADER_CTA.includes(pathname) && (
            <Link href="/advies" className={`btn ${styles.cta}`}>
              Start gratis advies
            </Link>
          )}
        </div>
      </header>

      {/* tabIndex -1 lets the skip link move keyboard focus here */}
      <main id="main" tabIndex={-1}>
        {children}
      </main>

      <footer className={styles.footer}>
        <div className={styles.inner}>
          <p>WarmtepompDemo is een demoproject. Alle prijzen zijn fictief.</p>
          <nav aria-label="Footer" className={styles.footerNav}>
            <Link href="/">Home</Link>
            <Link href="/advies">Advies</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
