import { Outfit, DM_Sans, Caveat } from "next/font/google";
import "./globals.css";
import "./home.css";
import "./theme.css";
import { appearanceScript } from "../lib/appearance";

const display = Outfit({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display" });
const sans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-sans" });
const hand = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-hand" });

export const metadata = {
  title: "Vaskya Nabila Putri | Data Analyst",
  description: "Portfolio of Vaskya Nabila Putri, featuring winning tender price prediction, retail stock allocation with Google Apps Script and Power BI dashboards.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${hand.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: appearanceScript }} /></head>
      <body>{children}</body>
    </html>
  );
}