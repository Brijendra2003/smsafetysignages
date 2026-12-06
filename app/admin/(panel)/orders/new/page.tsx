import type { Metadata } from "next";
import { getLead, getProductOptions } from "@/lib/data/admin";
import { OrderForm } from "@/components/admin/forms";
import { PageHeader, strParam } from "@/components/admin/ui";

export const metadata: Metadata = { title: "New order" };

export default async function NewOrderPage({ searchParams }: PageProps<"/admin/orders/new">) {
  const sp = await searchParams;
  const leadId = strParam(sp.lead);
  const [products, leadData] = await Promise.all([getProductOptions(), leadId ? getLead(leadId) : Promise.resolve(null)]);
  const lead = leadData?.lead;
  const priceOf = new Map(products.map((p) => [p.id, p.price]));

  const prefill = lead
    ? {
        lead_id: lead.id,
        customer_name: lead.name,
        phone: lead.phone,
        email: lead.email,
        company: lead.company,
        shipping_address: lead.city,
        items: (lead.items ?? []).map((i) => ({
          product_id: priceOf.has(i.product_id) ? i.product_id : null,
          product_name: i.name,
          quantity: i.quantity,
          unit_price: Number(priceOf.get(i.product_id) ?? 0),
        })),
      }
    : undefined;

  return (
    <>
      <PageHeader
        title="New order"
        sub={lead ? `Converting lead from ${lead.name}. Details and basket are pre-filled.` : "Create an order and generate a proforma invoice."}
        back={lead ? { href: `/admin/leads/${lead.id}`, label: "Back to lead" } : { href: "/admin/orders", label: "Orders" }}
      />
      <OrderForm order={null} products={products} prefill={prefill} />
    </>
  );
}
