import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { DM_Sans, Kalam, Montserrat, Outfit } from "next/font/google";
import { site } from "@/lib/site";
import { RouteSpinner } from "@/components/site/route-spinner";
import "./globals.css";

const body = DM_Sans({ variable: "--font-body", subsets: ["latin"], display: "swap" });
const display = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], weight: ["600", "700", "800", "900"], display: "swap" });
const hand = Kalam({ variable: "--font-kalam", subsets: ["latin"], weight: "700", display: "swap" });
const heading = Outfit({ variable: "--font-outfit", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Safety Signages & Emergency Exit Lights Manufacturer`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  keywords: [
    "safety signages",
    "emergency exit light",
    "glow in the dark signs",
    "photoluminescent signs",
    "evacuation plan",
    "fire safety signs",
    "hazard tape",
    "ISO 7010 signs",
    "safety signs Mumbai",
  ],
  applicationName: site.name,
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: site.name,
    title: site.name,
    description: site.description,
    images: [{ url: "/brand/logo.png", width: 460, height: 240, alt: site.name }],
  },
  twitter: { card: "summary_large_image", title: site.name, description: site.description },
};

export const viewport: Viewport = {
  themeColor: "#0f1b2d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${body.variable} ${display.variable} ${hand.variable} ${heading.variable} antialiased`} suppressHydrationWarning>
      <body className="min-h-dvh font-sans">
        <Suspense fallback={null}>
          <RouteSpinner />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
