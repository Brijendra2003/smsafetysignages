import { ChevronDown } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";

export const faqs = [
  {
    q: "Do your signs comply with ISO 7010 and Indian standards?",
    a: "Yes. Our pictograms follow ISO 7010, and colours and layouts follow IS 9457. We also make signs to NBC 2016 and Factory Act requirements, so they are ready for fire NOC and safety audits.",
  },
  {
    q: "What is the minimum order quantity?",
    a: "There is no strict minimum. We happily make a single sign, and bulk orders get slab-wise discounts. Custom-printed tapes and evacuation plans are made to order.",
  },
  {
    q: "How long does delivery take?",
    a: "Standard catalogue items are dispatched within 48–72 hours. Custom designs and evacuation plans usually take 3–5 working days after artwork approval. We ship across India.",
  },
  {
    q: "Can you make custom signs with our logo or in local languages?",
    a: "Absolutely. We print bilingual and trilingual signs (English, Hindi, Marathi and more), add your logo, and make any size or shape you need.",
  },
  {
    q: "What materials do you offer?",
    a: "Sunboard, ACP, aluminium, rigid PVC, self-adhesive vinyl, reflective sheeting and photoluminescent (glow-in-the-dark) material. We'll recommend the right one for indoor, outdoor or marine use.",
  },
  {
    q: "Do you provide installation?",
    a: "Yes, our team installs signs, exit lights and evacuation plans in the Mumbai, Thane and Palghar region. For other locations we share mounting guides and hardware with the order.",
  },
  {
    q: "How do I get a quotation?",
    a: "Add products to your quote basket, fill the contact form, or simply WhatsApp us a list or a photo of your site. You'll get a detailed quotation within one working day.",
  },
];

export function Faq() {
  return (
    <section className="py-14 sm:py-16" id="faq">
      <div className="container-page max-w-3xl">
        <SectionHeading align="center" title="Frequently Asked Questions" sub="Can't find what you're looking for? Call or WhatsApp us, and a real person will help." />
        <div className="space-y-3">
          {faqs.map((f, i) => (
            <details key={f.q} className="group rounded-xl bg-white px-5 shadow-card open:ring-1 open:ring-clay-100 sm:px-6" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[15px] font-semibold text-brand-900 [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-sand text-brand-900 transition group-open:rotate-180 group-open:bg-clay-600 group-open:text-white">
                  <ChevronDown className="size-4" aria-hidden />
                </span>
              </summary>
              <p className="pb-5 pr-8 text-sm leading-relaxed text-ink-600">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function faqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}
