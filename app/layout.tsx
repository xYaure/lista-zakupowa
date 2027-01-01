import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import Nav from "./components/Nav";
import SyncStatus from "./components/SyncStatus";

const font = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  variable: "--font-bricolage",
});

export const metadata: Metadata = { title: "Lista zakupów" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pl" className={font.variable}>
      <body className="min-h-screen antialiased">
        <Nav />
        <main className="mx-auto max-w-xl px-5 pb-16 pt-8">{children}</main>
        <SyncStatus />
      </body>
    </html>
  );
}
