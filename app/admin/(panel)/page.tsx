import Link from "next/link";
import { Inbox, IndianRupee, Package, ShoppingCart } from "lucide-react";
import { getDashboard } from "@/lib/data/admin";
import { LEAD_STATUSES } from "@/lib/types";
import { formatDateTime, formatINR, titleCase } from "@/lib/utils";
import { LeadsChart } from "@/components/admin/leads-chart";
import { Card, EmptyState, PageHeader, StatCard, StatusBadge } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";

export default async function DashboardPage() {
  const d = await getDashboard();
  return (
    <>
      <PageHeader
        title="Dashboard"
        sub="Your sales desk at a glance."
        actions={
          <>
            <Link href="/admin/leads/new" className={buttonClass("outline", "sm")}>
              New lead
            </Link>
            <Link href="/admin/orders/new" className={buttonClass("primary", "sm")}>
              New order
            </Link>
          </>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="New leads" value={d.newLeads} hint={`${d.conversionRate}% of all leads converted`} icon={<Inbox className="size-5" />} tone="accent" />
        <StatCard label="Open orders" value={d.openOrders} hint="Pending → dispatched" icon={<ShoppingCart className="size-5" />} tone="brand" />
        <StatCard label="Revenue this month" value={formatINR(d.revenue)} hint={`${formatINR(d.collected)} collected`} icon={<IndianRupee className="size-5" />} tone="success" />
        <StatCard label="Active products" value={d.activeProducts} hint="Visible on the website" icon={<Package className="size-5" />} tone="rose" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card title="Leads, last 14 days">
          <LeadsChart data={d.leadsPerDay} />
        </Card>
        <Card title="Lead pipeline">
          <ul className="space-y-3">
            {LEAD_STATUSES.map((s) => {
              const n = d.statusCounts[s];
              const pct = d.totalLeads ? Math.round((n / d.totalLeads) * 100) : 0;
              return (
                <li key={s}>
                  <Link href={`/admin/leads?status=${s}`} className="group block">
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-medium text-brand-900 group-hover:text-accent-600">{titleCase(s)}</span>
                      <span className="text-ink-500">{n}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-ink-100">
                      <div className="h-full rounded-full bg-gradient-to-r from-accent-500 to-rose-600" style={{ width: `${pct}%` }} />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card title="Recent leads" actions={<Link href="/admin/leads" className="text-sm font-semibold text-accent-600 hover:underline">View all</Link>} padded={false}>
          {d.recentLeads.length ? (
            <ul className="divide-y divide-ink-100">
              {d.recentLeads.map((l) => (
                <li key={l.id}>
                  <Link href={`/admin/leads/${l.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-canvas">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-brand-900">{l.name}</span>
                      <span className="block truncate text-xs text-ink-500">
                        {l.company || l.phone} · {formatDateTime(l.created_at)}
                      </span>
                    </span>
                    <StatusBadge status={l.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No leads yet" text="Enquiries from the website will appear here." />
          )}
        </Card>
        <Card title="Recent orders" actions={<Link href="/admin/orders" className="text-sm font-semibold text-accent-600 hover:underline">View all</Link>} padded={false}>
          {d.recentOrders.length ? (
            <ul className="divide-y divide-ink-100">
              {d.recentOrders.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-canvas">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-brand-900">
                        {o.order_number} · {o.customer_name}
                      </span>
                      <span className="block text-xs text-ink-500">{formatINR(o.total)}</span>
                    </span>
                    <StatusBadge status={o.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No orders yet" text="Convert a lead into an order to get started." />
          )}
        </Card>
      </div>
    </>
  );
}
