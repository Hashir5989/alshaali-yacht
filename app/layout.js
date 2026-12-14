import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const luxurySerif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-luxury-serif",
  display: "swap",
});

const luxurySans = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-luxury-sans",
  display: "swap",
});
import OceanAtmosphereCanvas from "@/components/OceanAtmosphereCanvas";
import ShipCompassCursor from "@/components/ShipCompassCursor";
import ScrollCompass from "@/components/ScrollCompass";
import PageTransitionManager from "@/components/PageTransitionManager";
import { LanguageProvider } from "@/context/LanguageContext";
import { SiteConfigProvider } from "@/components/SiteConfigContext";
import { getPublishedSiteChromeData } from "@/lib/cms/site";
import { getSiteUrl } from "@/lib/cms/seo";

export const viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

export const metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: "Al Shaali Marine | Luxury Superyachts & Shipyard UAE · Est. 1965",
  description:
    "Official Al Shaali Marine shipyard group portal. Pioneers of Arabian luxury superyachts, AS 130 tri-deck builds, offshore cruisers, and Ajman drydock refits since 1965.",
  keywords:
    "Al Shaali Marine, AS Marine, superyachts UAE, Dubai yacht builder, Ajman shipyard, AS 130, AS 100, luxury yachts, yacht refit UAE",
  icons: {
    icon: [
      { url: "/assets/favicon.png" },
      { url: "/favicon.ico" },
    ],
    apple: "/assets/apple-touch-icon.png",
  },
};

export default async function RootLayout({ children }) {
  const siteChrome = await getPublishedSiteChromeData();

  return (
    <html lang="en" className={`scroll-smooth ${luxurySerif.variable} ${luxurySans.variable}`}>
      <body className="bg-white text-[#202020] antialiased selection:bg-[#202020] selection:text-white flex flex-col min-h-screen relative font-sans">
        {/* Minimal Subtle Atmosphere Canvas */}
        <OceanAtmosphereCanvas />

        {/* Live Navigation Widget */}
        <ScrollCompass />

        <ShipCompassCursor />

        {/* Cinematic Luxury Page Transition Manager */}
        <LanguageProvider>
          <SiteConfigProvider initialData={siteChrome}>
            <PageTransitionManager>
              {children}
            </PageTransitionManager>
          </SiteConfigProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
