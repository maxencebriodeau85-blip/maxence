import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Rentimo — Comparez la rentabilité de vos investissements locatifs",
    template: "%s · Rentimo",
  },
  description:
    "Rendement brut, net, net-net, cash-flow, TRI : simulez et comparez vos investissements locatifs en quelques secondes, avec les prix réels DVF.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
