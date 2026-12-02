import { Outfit, DM_Sans, Caveat } from "next/font/google";
import "./globals.css";
import "./home.css";
import "./theme.css";
import { appearanceScript } from "../lib/appearance";

const display = Outfit({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display" });
const sans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-sans" });
const hand = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-hand" });

export const metadata = {
  title: "Vaskya Nabila Putri | Data, System & Business Analyst",
  description: "Portfolio Vaskya Nabila Putri: data analytics, system analysis, dan product research.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${display.variable} ${sans.variable} ${hand.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: appearanceScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
