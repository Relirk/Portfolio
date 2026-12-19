import type { Metadata, Viewport } from "next";
import { Albert_Sans, Anybody, Water_Brush } from "next/font/google";
import Arcade from "@/components/arcade";
import Header from "@/components/header";
import ProjectModal from "@/components/project-modal";
import { siteUrl } from "@/constants";
import "./globals.css";

const body = Albert_Sans({ subsets: ["latin"], variable: "--font-body" });
const display = Anybody({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-display",
  // Titles use a narrow width, which the automatic fallback does not know.
  adjustFontFallback: false,
  fallback: ["Display Fallback"],
});
const brush = Water_Brush({ subsets: ["latin"], weight: "400", variable: "--font-brush" });

const title = "Francisco Olvera | Game designer e desenvolvedor front-end";
const description =
  "Portfólio de Francisco Olvera, game designer e desenvolvedor front-end: jogos, sites, apps e back-end desde 2013.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | Francisco Olvera" },
  description,
  openGraph: {
    title,
    description,
    type: "website",
    locale: "pt_BR",
    images: { url: "/assets/og.jpg", width: 1200, height: 630 },
  },
};

export const viewport: Viewport = { themeColor: "#12141c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${body.variable} ${display.variable} ${brush.variable}`}>
      <body>
        <Header />
        <main>{children}</main>
        <ProjectModal />
        <Arcade />
      </body>
    </html>
  );
}
