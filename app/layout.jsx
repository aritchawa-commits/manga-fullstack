import './globals.css';
import Link from "next/link";
import ClientUser from "./ClientUser";

export const metadata = {
  title: "NekoTIRA",
  description: "Simple Nekopost-like reader"
};

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0 }}>
        <header
          style={{
            padding: "12px 16px",
            position: "sticky",
            top: 0,
            zIndex: 10,
            display: "flex",
            gap: 16,
            alignItems: "center"
          }}
        >
          <Link href="/" style={{ fontWeight: 800, letterSpacing: 0.2, color: "var(--text)" }}>
            NEKOTIRA
          </Link>

          <nav style={{ display: "flex", gap: 16, marginLeft: 8 }}>
            <Link href="/search">ค้นหา</Link>
            <Link href="/library">Library</Link>
            <Link href="/login">ล็อกอิน</Link>
            <ClientUser adminLink />
          </nav>

          <div style={{ marginLeft: "auto", width: 4, height: 24, background: "var(--accent)", borderRadius: 4 }} />
        </header>

        <main style={{ padding: 16, maxWidth: 1200, margin: "0 auto" }}>{children}</main>

        <footer style={{ padding: 16, marginTop: 40, textAlign: "center" }}>
          Demo prototype for learning purposes
        </footer>
      </body>
    </html>
  );
}
