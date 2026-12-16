import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const sans = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | ${site.tagline} — Epe, Lagos`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  keywords: [
    "Eye Ambassadors",
    "optometrist Epe Lagos",
    "eye clinic Epe",
    "Dr Peter Aina",
    "eye test Epe Lagos",
    "buy glasses online Nigeria",
    "contact lenses Lagos",
    "glaucoma Epe",
  ],
  openGraph: {
    title: `${site.name} | ${site.motto}`,
    description: "Modern eye care, premium eyewear, and community health education. Epe, Lagos.",
    url: site.url,
    siteName: site.name,
    images: [{ url: "/logo.png", width: 756, height: 756 }],
    locale: "en_NG",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#1B2D53",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
