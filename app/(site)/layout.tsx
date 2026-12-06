import { Suspense } from "react";
import { getCategories, getSettings } from "@/lib/data/public";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { MobileActionBar, WhatsAppFab } from "@/components/site/floating-actions";
import { NetworkStatus } from "@/components/site/network-status";
import { Preloader } from "@/components/site/preloader";
import { QuoteProvider } from "@/components/site/quote-provider";
import { TopBar } from "@/components/site/top-bar";
import { ServiceStrip } from "@/components/home/sections";
import { Logo } from "@/components/site/logo";

function HeaderFallback() {
  return (
    <div className="sticky top-0 z-50 border-b border-sand-200/80 bg-cream">
      <div className="container-page flex h-[72px] items-center">
        <Logo />
      </div>
    </div>
  );
}

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  return (
    <QuoteProvider>
      {/* Warm off-white canvas for the public site only; the admin keeps its own background. */}
      <div className="fixed inset-0 -z-10 bg-cream" aria-hidden />
      <Preloader />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lift">
        Skip to content
      </a>
      <TopBar settings={settings} />
      <Suspense fallback={<HeaderFallback />}>
        <Header phone={settings.phone} whatsapp={settings.whatsapp} categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
      </Suspense>
      <main id="main" className="min-h-[60vh] pb-16 sm:pb-0">
        {children}
      </main>
      <ServiceStrip />
      <Footer settings={settings} categories={categories} />
      <WhatsAppFab whatsapp={settings.whatsapp} />
      <MobileActionBar phone={settings.phone} whatsapp={settings.whatsapp} />
      <NetworkStatus />
    </QuoteProvider>
  );
}
