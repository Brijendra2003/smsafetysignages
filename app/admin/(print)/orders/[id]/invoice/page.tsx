import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getOrder } from "@/lib/data/admin";
import { getSettings } from "@/lib/data/public";
import { site } from "@/lib/site";
import { formatDate, formatINR } from "@/lib/utils";
import { PrintButton } from "@/components/admin/client-ui";
import { SignLoader } from "@/components/ui/spinner";

export const metadata: Metadata = { title: "Proforma invoice" };

async function Invoice({ params }: { params: PageProps<"/admin/orders/[id]/invoice">["params"] }) {
  const { id } = await params;
  const [order, settings] = await Promise.all([getOrder(id), getSettings()]);
  if (!order) notFound();
  const balance = Number(order.total) - Number(order.amount_paid);

  return (
    <div className="mx-auto max-w-4xl bg-white p-6 shadow-soft sm:p-10 print:max-w-none print:p-0 print:shadow-none">
      <div className="no-print mb-6 flex justify-end">
        <PrintButton />
      </div>
      <header className="flex flex-col justify-between gap-6 border-b-2 border-brand-900 pb-6 sm:flex-row">
        <div>
          <Image src="/brand/logo-horizontal.png" alt={site.name} width={476} height={122} className="h-14 w-auto mix-blend-multiply" priority />
          <p className="mt-3 max-w-xs text-xs text-ink-600">
            {settings.address}
            <br />
            {settings.phone} · {settings.email}
          </p>
        </div>
        <div className="sm:text-right">
          <h1 className="font-display text-2xl font-extrabold uppercase tracking-wide text-brand-900">Proforma Invoice</h1>
          <dl className="mt-2 text-sm">
            <div>
              <dt className="inline text-ink-500">No. </dt>
              <dd className="inline font-semibold">{order.order_number}</dd>
            </div>
            <div>
              <dt className="inline text-ink-500">Date </dt>
              <dd className="inline font-semibold">{formatDate(order.created_at)}</dd>
            </div>
            {order.expected_dispatch && (
              <div>
                <dt className="inline text-ink-500">Expected dispatch </dt>
                <dd className="inline font-semibold">{formatDate(order.expected_dispatch)}</dd>
              </div>
            )}
          </dl>
        </div>
      </header>

      <section className="grid gap-6 py-6 text-sm sm:grid-cols-2">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-ink-500">Bill to</h2>
          <p className="mt-1 font-semibold text-brand-900">{order.customer_name}</p>
          {order.company && <p>{order.company}</p>}
          {order.billing_address && <p className="whitespace-pre-line text-ink-600">{order.billing_address}</p>}
          {order.gstin && <p className="mt-1">GSTIN: {order.gstin}</p>}
          {order.phone && <p className="text-ink-600">{order.phone}</p>}
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-ink-500">Ship to</h2>
          <p className="mt-1 whitespace-pre-line text-ink-600">{order.shipping_address || order.billing_address || "Same as billing"}</p>
        </div>
      </section>

      <table className="w-full text-sm">
        <thead>
          <tr className="bg-brand-900 text-left text-white">
            <th className="px-3 py-2">#</th>
            <th className="px-3 py-2">Item</th>
            <th className="px-3 py-2 text-right">Qty</th>
            <th className="px-3 py-2 text-right">Rate</th>
            <th className="px-3 py-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {(order.order_items ?? []).map((i, n) => (
            <tr key={i.id ?? n} className="border-b border-ink-200">
              <td className="px-3 py-2">{n + 1}</td>
              <td className="px-3 py-2">{i.product_name}</td>
              <td className="px-3 py-2 text-right">{i.quantity}</td>
              <td className="px-3 py-2 text-right">{formatINR(i.unit_price)}</td>
              <td className="px-3 py-2 text-right">{formatINR(i.line_total ?? i.quantity * i.unit_price)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 flex justify-end">
        <dl className="w-full max-w-xs space-y-1.5 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-500">Subtotal</dt>
            <dd>{formatINR(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-500">GST ({Number(order.tax_rate)}%)</dt>
            <dd>{formatINR(order.tax_amount)}</dd>
          </div>
          {Number(order.shipping_fee) > 0 && (
            <div className="flex justify-between">
              <dt className="text-ink-500">Shipping</dt>
              <dd>{formatINR(order.shipping_fee)}</dd>
            </div>
          )}
          <div className="flex justify-between border-t-2 border-brand-900 pt-2 text-base font-bold">
            <dt>Total</dt>
            <dd>{formatINR(order.total)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-500">Paid</dt>
            <dd>{formatINR(order.amount_paid)}</dd>
          </div>
          <div className="flex justify-between font-semibold text-rose-600">
            <dt>Balance due</dt>
            <dd>{formatINR(balance)}</dd>
          </div>
        </dl>
      </div>

      <footer className="mt-10 grid gap-6 border-t border-ink-200 pt-6 text-xs text-ink-600 sm:grid-cols-2">
        <div>
          <h3 className="font-bold uppercase tracking-wider text-brand-900">Terms</h3>
          <ul className="mt-1 list-inside list-disc space-y-0.5">
            <li>This is a proforma invoice, not a tax invoice.</li>
            <li>Prices are in INR. GST as applicable.</li>
            <li>Dispatch after payment confirmation as agreed.</li>
          </ul>
        </div>
        <div className="sm:text-right">
          <p className="font-bold text-brand-900">For {site.legalName}</p>
          <p className="mt-10 border-t border-ink-300 pt-1 sm:ml-auto sm:w-48">Authorised signatory</p>
        </div>
      </footer>
      {order.notes && <p className="mt-6 whitespace-pre-line text-xs text-ink-500">Note: {order.notes}</p>}
    </div>
  );
}

export default function InvoicePage({ params }: PageProps<"/admin/orders/[id]/invoice">) {
  return (
    <div className="min-h-dvh bg-canvas py-8 print:bg-white print:py-0">
      <Suspense fallback={<SignLoader label="Preparing invoice…" className="py-24" />}>
        <Invoice params={params} />
      </Suspense>
    </div>
  );
}
