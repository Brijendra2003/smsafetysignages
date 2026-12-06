import { getCategories, getClients, getFeaturedProducts, getHeroSlides, getSettings, getTestimonials } from "@/lib/data/public";
import { site } from "@/lib/site";
import { Hero } from "@/components/home/hero";
import {
  CategoryBento,
  Clients,
  FeaturedProducts,
  Industries,
  OfferBanner,
  ProcessSteps,
  PromiseStrip,
  Testimonials,
  WhyUs,
} from "@/components/home/sections";
import { CtaSection } from "@/components/site/cta-section";
import { Faq, faqJsonLd } from "@/components/site/faq";
import { JsonLd } from "@/components/site/json-ld";

export default async function HomePage() {
  const [settings, categories, featured, clients, testimonials, heroSlides] = await Promise.all([
    getSettings(),
    getCategories(),
    getFeaturedProducts(8),
    getClients(),
    getTestimonials(),
    getHeroSlides(),
  ]);

  const business = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: site.name,
    description: site.description,
    url: site.url,
    logo: `${site.url}/brand/logo.png`,
    image: `${site.url}/brand/logo.png`,
    telephone: settings.phone,
    email: settings.email,
    address: { "@type": "PostalAddress", streetAddress: settings.address, addressLocality: "Mumbai", addressRegion: "Maharashtra", addressCountry: "IN" },
    openingHours: "Mo-Sa 09:00-18:00",
    areaServed: "IN",
    slogan: site.tagline,
  };

  // Hero social proof: the "clients/customers" stat if there is one, and the average review rating.
  const clientStat = settings.stats.find((s) => /client|customer/i.test(s.label)) ?? settings.stats[0];
  const rating = testimonials.length ? Math.round((testimonials.reduce((n, t) => n + t.rating, 0) / testimonials.length) * 10) / 10 : undefined;

  return (
    <>
      <JsonLd data={business} />
      <JsonLd data={faqJsonLd()} />
      <Hero slides={heroSlides} clients={clients} stat={clientStat} rating={rating} />
      <PromiseStrip />
      <CategoryBento categories={categories} />
      <FeaturedProducts products={featured} />
      <OfferBanner />
      <ProcessSteps />
      <WhyUs stats={settings.stats} />
      <Industries />
      <Testimonials testimonials={testimonials} />
      <Clients clients={clients} />
      <Faq />
      <CtaSection settings={settings} categories={categories} />
    </>
  );
}
