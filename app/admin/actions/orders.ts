"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { orderSchema } from "@/lib/admin-validation";
import { adminDb } from "@/lib/auth";
import { json, str, values } from "@/lib/form-data";
import { ORDER_STATUSES, PAYMENT_STATUSES, type ActionState, type OrderItem, type OrderStatus, type PaymentStatus } from "@/lib/types";
import { fieldErrors } from "@/lib/validation";

const round = (n: number) => Math.round(n * 100) / 100;

export async function saveOrder(id: string | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await adminDb();
  const parsed = orderSchema.safeParse({
    lead_id: str(formData, "lead_id") || null,
    customer_name: str(formData, "customer_name"),
    phone: str(formData, "phone"),
    email: str(formData, "email"),
    company: str(formData, "company"),
    gstin: str(formData, "gstin"),
    billing_address: str(formData, "billing_address"),
    shipping_address: str(formData, "shipping_address"),
    status: str(formData, "status") || "pending",
    payment_status: str(formData, "payment_status") || "unpaid",
    tax_rate: str(formData, "tax_rate") || "18",
    shipping_fee: str(formData, "shipping_fee") || "0",
    amount_paid: str(formData, "amount_paid") || "0",
    expected_dispatch: str(formData, "expected_dispatch"),
    notes: str(formData, "notes"),
    items: json<OrderItem[]>(formData, "items", []),
  });
  if (!parsed.success) return { ok: false, message: "Please fix the errors.", errors: fieldErrors(parsed.error), values: values(formData) };

  // Totals are always computed here; anything the browser sent is ignored.
  const { items, ...order } = parsed.data;
  const subtotal = round(items.reduce((s, i) => s + i.quantity * i.unit_price, 0));
  const tax_amount = round((subtotal * order.tax_rate) / 100);
  const total = round(subtotal + tax_amount + order.shipping_fee);
  const row = { ...order, subtotal, tax_amount, total };

  let orderId = id;
  if (id) {
    const { error } = await supabase.from("orders").update(row).eq("id", id);
    if (error) return { ok: false, message: error.message, values: values(formData) };
  } else {
    const { data, error } = await supabase.from("orders").insert(row).select("id").single();
    if (error) return { ok: false, message: error.message, values: values(formData) };
    orderId = data.id;
  }

  const { error: delError } = await supabase.from("order_items").delete().eq("order_id", orderId!);
  if (delError) return { ok: false, message: delError.message };
  const { error: itemsError } = await supabase.from("order_items").insert(items.map((i) => ({ ...i, order_id: orderId })));
  if (itemsError) return { ok: false, message: itemsError.message };

  if (order.lead_id) await supabase.from("leads").update({ status: "converted" }).eq("id", order.lead_id);

  if (!id) redirect(`/admin/orders/${orderId}`);
  refresh();
  return { ok: true, message: "Order saved." };
}

export async function setOrderStatus(id: string, status: string) {
  if (!ORDER_STATUSES.includes(status as OrderStatus)) throw new Error("Invalid status");
  const { supabase } = await adminDb();
  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}

export async function setPaymentStatus(id: string, payment_status: string) {
  if (!PAYMENT_STATUSES.includes(payment_status as PaymentStatus)) throw new Error("Invalid status");
  const { supabase } = await adminDb();
  const { error } = await supabase.from("orders").update({ payment_status }).eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}

export async function deleteOrder(id: string) {
  const { supabase } = await adminDb();
  const { error } = await supabase.from("orders").delete().eq("id", id);
  if (error) throw new Error(error.message);
  redirect("/admin/orders");
}
