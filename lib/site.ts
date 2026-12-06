export const site = {
  name: "SM Safety & Signages",
  shortName: "SM Safety",
  legalName: "SM Safety & Signages",
  tagline: "Safety Today, Secure Tomorrow",
  description:
    "Manufacturers of emergency exit lights, safety signages, glow-in-the-dark signs, evacuation plans and safety tapes. Made in Mumbai, delivered across India.",
  founded: 2021,
  serviceArea: "Pan-India",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  standards: ["ISO 7010", "IS 9457", "BIS", "NBC 2016", "IMO"],
  nav: [
    { href: "/", label: "Home" },
    { href: "/products", label: "Products" },
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact Us" },
  ],
} as const;

/** Digits only, with the Indian country code when a 10-digit number is given. */
function phoneDigits(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 ? `91${digits}` : digits;
}

export function whatsappLink(number: string, message = "Hi SM Safety, I'd like a quote for safety signages.") {
  return `https://wa.me/${phoneDigits(number)}?text=${encodeURIComponent(message)}`;
}

export function telLink(phone: string) {
  return `tel:+${phoneDigits(phone)}`;
}
