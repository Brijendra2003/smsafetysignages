import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { setOrderStatus } from "@/app/admin/actions/orders";
import { getOrders } from "@/lib/data/admin";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/types";
import { formatDate, formatINR } from "@/lib/utils";
import { StatusSelect } from "@/components/admin/client-ui";
import { EmptyState, FilterBar, FilterSelect, PageHeader, Pagination, pageParam, StatusBadge, strParam, TableWrap } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "Orders" };

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const sp = await searchParams;
  const filters = { q: strParam(sp.q), status: strParam(sp.status), payment: strParam(sp.payment), page: pageParam(sp.page) };
  const { rows, total } = await getOrders(filters);

  return (
    <>
      <PageHeader
        title="Orders"
        sub="Track production, dispatch and payments."
        actions={
          <Link href="/admin/orders/new" className={buttonClass("primary", "sm")}>
            <Plus className="size-4" /> New order
          </Link>
        }
      />
      <FilterBar action="/admin/orders" q={filters.q}>
        <FilterSelect name="status" value={filters.status} options={ORDER_STATUSES} placeholder="All statuses" />
        <FilterSelect name="payment" value={filters.payment} options={PAYMENT_STATUSES} placeholder="All payments" />
      </FilterBar>
      {rows.length ? (
        <TableWrap>
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th className="text-right">Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Dispatch</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td>
                  <Link href={`/admin/orders/${o.id}`} className="font-semibold text-brand-900 hover:text-accent-600">
                    {o.order_number}
                  </Link>
                  <span className="block text-xs text-ink-500">{formatDate(o.created_at)}</span>
                </td>
                <td>
                  {o.customer_name}
                  {o.company && <span className="block text-xs text-ink-500">{o.company}</span>}
                </td>
                <td className="text-right font-semibold">{formatINR(o.total)}</td>
                <td>
                  <StatusBadge status={o.payment_status} />
                </td>
                <td>
                  <StatusSelect value={o.status} options={ORDER_STATUSES} action={setOrderStatus.bind(null, o.id)} label={`Status for ${o.order_number}`} />
                </td>
                <td className="text-xs text-ink-500">{formatDate(o.expected_dispatch)}</td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      ) : (
        <div className="rounded-2xl border border-ink-200 bg-white">
          <EmptyState title="No orders found" text="Open a lead and click “Convert to order”, or create one directly." />
        </div>
      )}
      <Pagination page={filters.page} total={total} basePath="/admin/orders" params={{ q: filters.q, status: filters.status, payment: filters.payment }} />
    </>
  );
}
