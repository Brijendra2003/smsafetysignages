import type { Metadata } from "next";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { NewLeadForm } from "@/components/admin/forms";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "New lead" };

export default async function NewLeadPage() {
  await connection();
  await requireAdmin();
  return (
    <>
      <PageHeader title="Add a lead" sub="For enquiries that came by phone, walk-in or email." back={{ href: "/admin/leads", label: "Leads" }} />
      <NewLeadForm />
    </>
  );
}
