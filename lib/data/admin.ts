import "server-only";
import { cache } from "react";
import { adminDb } from "../auth";
import { seedSettings } from "../seed";
import { escapeLike } from "../utils";
import {
  LEAD_STATUSES,
  PAGE_SIZE,
  type Category,
  type Client,
  type HeroSlide,
  type Lead,
  type LeadStatus,
  type Order,
  type Product,
  type SiteSettings,
  type Testimonial,
} from "../types";

function range(page: number) {
  const p = Math.max(1, page || 1);
  return [(p - 1) * PAGE_SIZE, p * PAGE_SIZE - 1] as const;
}

/* ---------------- leads ---------------- */
export type LeadFilters = { q?: string; status?: string; source?: string; page?: number };

export async function getLeads(filters: LeadFilters) {
  const { supabase } = await adminDb();
  let query = supabase.from("leads").select("*", { count: "exact" }).order("created_at", { ascending: false });
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.source) query = query.eq("source", filters.source);
  const q = escapeLike(filters.q ?? "");
  if (q) query = query.or(`name.ilike.%${q}%,phone.ilike.%${q}%,email.ilike.%${q}%,company.ilike.%${q}%,city.ilike.%${q}%`);
  const [from, to] = range(filters.page ?? 1);
  const { data, count, error } = await query.range(from, to);
  if (error) throw new Error(error.message);
  return { rows: (data ?? []) as Lead[], total: count ?? 0 };
}

export async function getLeadsForExport(filters: LeadFilters) {
  const { supabase } = await adminDb();
  let query = supabase.from("leads").select("*").order("created_at", { ascending: false }).limit(5000);
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.source) query = query.eq("source", filters.source);
  const q = escapeLike(filters.q ?? "");
  if (q) query = query.or(`name.ilike.%${q}%,phone.ilike.%${q}%,email.ilike.%${q}%,company.ilike.%${q}%,city.ilike.%${q}%`);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as Lead[];
}

export async function getLead(id: string) {
  const { supabase } = await adminDb();
  const [{ data: lead }, { data: orders }] = await Promise.all([
    supabase.from("leads").select("*").eq("id", id).maybeSingle(),
    supabase.from("orders").select("id, order_number, status, total, created_at").eq("lead_id", id).order("created_at"),
  ]);
  return lead ? { lead: lead as Lead, orders: (orders ?? []) as Pick<Order, "id" | "order_number" | "status" | "total" | "created_at">[] } : null;
}

/* ---------------- orders ---------------- */
export type OrderFilters = { q?: string; status?: string; payment?: string; page?: number };

export async function getOrders(filters: OrderFilters) {
  const { supabase } = await adminDb();
  let query = supabase.from("orders").select("*", { count: "exact" }).order("created_at", { ascending: false });
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.payment) query = query.eq("payment_status", filters.payment);
  const q = escapeLike(filters.q ?? "");
  if (q) query = query.or(`order_number.ilike.%${q}%,customer_name.ilike.%${q}%,company.ilike.%${q}%,phone.ilike.%${q}%`);
  const [from, to] = range(filters.page ?? 1);
  const { data, count, error } = await query.range(from, to);
  if (error) throw new Error(error.message);
  return { rows: (data ?? []) as Order[], total: count ?? 0 };
}

export async function getOrder(id: string) {
  const { supabase } = await adminDb();
  const { data } = await supabase.from("orders").select("*, order_items(*)").eq("id", id).maybeSingle();
  if (!data) return null;
  const order = data as Order;
  order.order_items = [...(order.order_items ?? [])].sort((a, b) => (a.id ?? "").localeCompare(b.id ?? ""));
  return order;
}

/* ---------------- catalogue & content ---------------- */
export async function getAdminCategories() {
  const { supabase } = await adminDb();
  const { data } = await supabase.from("categories").select("*").order("sort_order").order("name");
  return (data ?? []) as Category[];
}

export async function getAdminCategory(id: string) {
  const { supabase } = await adminDb();
  const { data } = await supabase.from("categories").select("*").eq("id", id).maybeSingle();
  return data as Category | null;
}

export type ProductFilters = { q?: string; category?: string; page?: number };

export async function getAdminProducts(filters: ProductFilters) {
  const { supabase } = await adminDb();
  let query = supabase
    .from("products")
    .select("*, category:categories(id, slug, name)", { count: "exact" })
    .order("sort_order")
    .order("name");
  if (filters.category) query = query.eq("category_id", filters.category);
  const q = escapeLike(filters.q ?? "");
  if (q) query = query.or(`name.ilike.%${q}%,sku.ilike.%${q}%,slug.ilike.%${q}%`);
  const [from, to] = range(filters.page ?? 1);
  const { data, count, error } = await query.range(from, to);
  if (error) throw new Error(error.message);
  return { rows: (data ?? []) as Product[], total: count ?? 0 };
}

export async function getAdminProduct(id: string) {
  const { supabase } = await adminDb();
  const { data } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  return data as Product | null;
}

export async function getProductOptions() {
  const { supabase } = await adminDb();
  const { data } = await supabase.from("products").select("id, name, price").order("name");
  return (data ?? []) as Pick<Product, "id" | "name" | "price">[];
}

export async function getAdminClients() {
  const { supabase } = await adminDb();
  const { data } = await supabase.from("clients").select("*").order("sort_order");
  return (data ?? []) as Client[];
}

export async function getAdminHeroSlides() {
  const { supabase } = await adminDb();
  const { data, error } = await supabase.from("hero_slides").select("*").order("sort_order").order("created_at");
  return { slides: (data ?? []) as HeroSlide[], error: error?.message ?? null };
}

export async function getAdminTestimonials() {
  const { supabase } = await adminDb();
  const { data } = await supabase.from("testimonials").select("*").order("sort_order");
  return (data ?? []) as Testimonial[];
}

export async function getAdminSettings(): Promise<SiteSettings> {
  const { supabase } = await adminDb();
  const { data } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  return { ...seedSettings, ...(data ?? {}) } as SiteSettings;
}

/* ---------------- dashboard ---------------- */
export const getNavCounts = cache(async () => {
  const { supabase } = await adminDb();
  const [leads, orders] = await Promise.all([
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("orders").select("id", { count: "exact", head: true }).in("status", ["pending", "confirmed", "in_production"]),
  ]);
  return { newLeads: leads.count ?? 0, openOrders: orders.count ?? 0 };
});

/** Calendar day (YYYY-MM-DD) in India time. */
function istDay(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(date);
}

export async function getDashboard() {
  const { supabase } = await adminDb();
  const now = new Date();
  const since = new Date(now.getTime() - 14 * 86400000);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const [recentWindow, statusRows, newLeads, openOrders, monthOrders, activeProducts, recentLeads, recentOrders] =
    await Promise.all([
      supabase.from("leads").select("created_at").gte("created_at", since.toISOString()),
      supabase.from("leads").select("status"),
      supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "new"),
      supabase.from("orders").select("id", { count: "exact", head: true }).in("status", ["pending", "confirmed", "in_production", "dispatched"]),
      supabase.from("orders").select("total, amount_paid, status").gte("created_at", monthStart).neq("status", "cancelled"),
      supabase.from("products").select("id", { count: "exact", head: true }).eq("is_active", true),
      supabase.from("leads").select("*").order("created_at", { ascending: false }).limit(6),
      supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(6),
    ]);

  const days: { day: string; label: string; count: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000);
    days.push({
      day: istDay(d),
      label: new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(d),
      count: 0,
    });
  }
  for (const row of recentWindow.data ?? []) {
    const bucket = days.find((d) => d.day === istDay(new Date(row.created_at)));
    if (bucket) bucket.count++;
  }

  const statusCounts = Object.fromEntries(LEAD_STATUSES.map((s) => [s, 0])) as Record<LeadStatus, number>;
  for (const row of statusRows.data ?? []) statusCounts[row.status as LeadStatus]++;
  const totalLeads = (statusRows.data ?? []).length;

  const revenue = (monthOrders.data ?? []).reduce((s, o) => s + Number(o.total || 0), 0);
  const collected = (monthOrders.data ?? []).reduce((s, o) => s + Number(o.amount_paid || 0), 0);

  return {
    leadsPerDay: days,
    statusCounts,
    totalLeads,
    conversionRate: totalLeads ? Math.round((statusCounts.converted / totalLeads) * 100) : 0,
    newLeads: newLeads.count ?? 0,
    openOrders: openOrders.count ?? 0,
    revenue,
    collected,
    activeProducts: activeProducts.count ?? 0,
    recentLeads: (recentLeads.data ?? []) as Lead[],
    recentOrders: (recentOrders.data ?? []) as Order[],
  };
}
