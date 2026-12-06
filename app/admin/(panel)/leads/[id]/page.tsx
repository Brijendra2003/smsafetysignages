import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail, Phone, ShoppingCart, Trash2 } from "lucide-react";
import { deleteLead } from "@/app/admin/actions/leads";
import { getLead } from "@/lib/data/admin";
import { telLink, whatsappLink } from "@/lib/site";
import { formatDateTime, formatINR, titleCase } from "@/lib/utils";
import { ConfirmAction } from "@/components/admin/client-ui";
import { LeadUpdateForm } from "@/components/admin/forms";
import { Card, PageHeader, StatusBadge } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "Lead" };

export default async function LeadPage({ params }: PageProps<"/admin/leads/[id]">) {
  const { id } = await params;
  const data = await getLead(id);
  if (!data) notFound();
  const { lead, orders } = data;

  const details: [string, string | null][] = [
    ["Phone", lead.phone],
    ["Email", lead.email],
    ["Company", lead.company],
    ["City", lead.city],
    ["Subject", lead.subject],
    ["Source", titleCase(lead.source)],
    ["Received", formatDateTime(lead.created_at)],
  ];

  return (
    <>
      <PageHeader
        title={lead.name}
        sub={<StatusBadge status={lead.status} />}
        back={{ href: "/admin/leads", label: "Leads" }}
        actions={
          <>
            <a href={telLink(lead.phone)} className={buttonClass("outline", "sm")}>
              <Phone className="size-4" /> Call
            </a>
            <a href={whatsappLink(lead.phone, `Hi ${lead.name}, this is SM Safety & Signages regarding your enquiry.`)} target="_blank" rel="noopener noreferrer" className={buttonClass("whatsapp", "sm")}>
              <WhatsAppIcon className="size-4" /> WhatsApp
            </a>
            {lead.email && (
              <a href={`mailto:${lead.email}`} className={buttonClass("outline", "sm")}>
                <Mail className="size-4" /> Email
              </a>
            )}
            <Link href={`/admin/orders/new?lead=${lead.id}`} className={buttonClass("primary", "sm")}>
              <ShoppingCart className="size-4" /> Convert to order
            </Link>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Card title="Details">
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {details.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-ink-500">{k}</dt>
                  <dd className="mt-0.5 text-sm text-brand-900">{v || "—"}</dd>
                </div>
              ))}
            </dl>
            {lead.message && (
              <div className="mt-5 rounded-xl bg-canvas p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">Message</p>
                <p className="mt-1 whitespace-pre-line text-sm text-brand-900">{lead.message}</p>
              </div>
            )}
          </Card>
          {lead.items?.length > 0 && (
            <Card title="Quote basket" padded={false}>
              <ul className="divide-y divide-ink-100">
                {lead.items.map((i) => (
                  <li key={i.product_id} className="flex items-center justify-between px-5 py-3 text-sm">
                    <Link href={`/products/${i.slug}`} target="_blank" className="font-medium text-brand-900 hover:text-accent-600">
                      {i.name}
                    </Link>
                    <span className="font-semibold">× {i.quantity}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          {orders.length > 0 && (
            <Card title="Orders from this lead" padded={false}>
              <ul className="divide-y divide-ink-100">
                {orders.map((o) => (
                  <li key={o.id}>
                    <Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between px-5 py-3 text-sm hover:bg-canvas">
                      <span className="font-semibold text-brand-900">{o.order_number}</span>
                      <span className="flex items-center gap-3">
                        {formatINR(o.total)} <StatusBadge status={o.status} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
        <div className="space-y-4">
          <Card title="Follow-up">
            <LeadUpdateForm lead={lead} />
          </Card>
          <ConfirmAction action={deleteLead.bind(null, lead.id)} confirm="Delete this lead permanently?">
            <Trash2 className="size-4" /> Delete lead
          </ConfirmAction>
        </div>
      </div>
    </>
  );
}
