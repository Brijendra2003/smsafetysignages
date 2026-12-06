import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText, Trash2 } from "lucide-react";
import { deleteOrder, setOrderStatus, setPaymentStatus } from "@/app/admin/actions/orders";
import { getOrder, getProductOptions } from "@/lib/data/admin";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/types";
import { cn, formatDate, formatINR, titleCase } from "@/lib/utils";
import { ConfirmAction, StatusSelect } from "@/components/admin/client-ui";
import { OrderForm } from "@/components/admin/forms";
import { Card, PageHeader } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "Order" };

const pipeline = ORDER_STATUSES.filter((s) => s !== "cancelled");

export default async function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  const [order, products] = await Promise.all([getOrder(id), getProductOptions()]);
  if (!order) notFound();
  const step = pipeline.indexOf(order.status as (typeof pipeline)[number]);
  const balance = Number(order.total) - Number(order.amount_paid);

  return (
    <>
      <PageHeader
        title={`Order ${order.order_number}`}
        sub={`Created ${formatDate(order.created_at)}${order.lead_id ? " · from a website lead" : ""}`}
        back={{ href: "/admin/orders", label: "Orders" }}
        actions={
          <>
            {order.lead_id && (
              <Link href={`/admin/leads/${order.lead_id}`} className={buttonClass("outline", "sm")}>
                View lead
              </Link>
            )}
            <Link href={`/admin/orders/${order.id}/invoice`} target="_blank" className={buttonClass("brand", "sm")}>
              <FileText className="size-4" /> Proforma invoice
            </Link>
          </>
        }
      />

      <Card className="mb-6">
        {order.status === "cancelled" ? (
          <p className="text-sm font-semibold text-rose-600">This order is cancelled.</p>
        ) : (
          <ol className="flex flex-wrap items-center gap-2">
            {pipeline.map((s, i) => (
              <li key={s} className="flex items-center gap-2">
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold",
                    i < step && "bg-success-100 text-success-700",
                    i === step && "bg-accent-500 text-white",
                    i > step && "bg-ink-100 text-ink-500",
                  )}
                >
                  {titleCase(s)}
                </span>
                {i < pipeline.length - 1 && <span className="h-px w-4 bg-ink-300" />}
              </li>
            ))}
          </ol>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm">
          <span className="flex items-center gap-2">
            Status <StatusSelect value={order.status} options={ORDER_STATUSES} action={setOrderStatus.bind(null, order.id)} label="Order status" />
          </span>
          <span className="flex items-center gap-2">
            Payment <StatusSelect value={order.payment_status} options={PAYMENT_STATUSES} action={setPaymentStatus.bind(null, order.id)} label="Payment status" />
          </span>
          <span>
            Paid <strong>{formatINR(order.amount_paid)}</strong> of <strong>{formatINR(order.total)}</strong>
            {balance > 0 && <span className="ml-2 font-semibold text-rose-600">Balance {formatINR(balance)}</span>}
          </span>
        </div>
      </Card>

      <OrderForm key={order.updated_at} order={order} products={products} />

      <div className="mt-6">
        <ConfirmAction action={deleteOrder.bind(null, order.id)} confirm={`Delete order ${order.order_number}? This cannot be undone.`}>
          <Trash2 className="size-4" /> Delete order
        </ConfirmAction>
      </div>
    </>
  );
}
