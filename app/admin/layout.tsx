import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | SM Safety Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  // The public site uses serif headings; the admin panel keeps its original sans-serif look.
  return <div className="min-h-dvh bg-canvas [--font-display:var(--font-montserrat),ui-sans-serif,sans-serif]">{children}</div>;
}
