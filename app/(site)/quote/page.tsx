import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { QuoteBasket } from "@/components/site/quote-basket";

export const metadata: Metadata = {
  title: "Quote Basket",
  robots: { index: false, follow: true },
};

export default function QuotePage() {
  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { href: "/products", label: "Products" }, { label: "Quote basket" }]}
        eyebrow="Request a quotation"
        title="Your quote basket"
        sub="Adjust quantities, add your details and submit. You'll get a detailed quotation with bulk pricing within one working day."
      />
      <section className="container-page py-10 sm:py-14">
        <QuoteBasket />
      </section>
    </>
  );
}
