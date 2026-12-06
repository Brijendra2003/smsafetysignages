import type { Metadata } from "next";
import Link from "next/link";
import { Download, Plus } from "lucide-react";
import { setLeadStatus } from "@/app/admin/actions/leads";
import { getLeads } from "@/lib/data/admin";
import { LEAD_SOURCES, LEAD_STATUSES } from "@/lib/types";
import { formatDateTime, titleCase } from "@/lib/utils";
import { StatusSelect } from "@/components/admin/client-ui";
import { EmptyState, FilterBar, FilterSelect, PageHeader, Pagination, pageParam, strParam, TableWrap } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "Leads" };

export default async function LeadsPage({ searchParams }: PageProps<"/admin/leads">) {
  const sp = await searchParams;
  const filters = { q: strParam(sp.q), status: strParam(sp.status), source: strParam(sp.source), page: pageParam(sp.page) };
  const { rows, total } = await getLeads(filters);
  const exportQs = new URLSearchParams(Object.entries({ q: filters.q, status: filters.status, source: filters.source }).filter(([, v]) => v));

  return (
    <>
      <PageHeader
        title="Leads"
        sub="Every enquiry from the website, plus leads you add manually."
        actions={
          <>
            <a href={`/api/admin/leads-export?${exportQs}`} className={buttonClass("outline", "sm")}>
              <Download className="size-4" /> Export CSV
            </a>
            <Link href="/admin/leads/new" className={buttonClass("primary", "sm")}>
              <Plus className="size-4" /> Add lead
            </Link>
          </>
        }
      />
      <FilterBar action="/admin/leads" q={filters.q}>
        <FilterSelect name="status" value={filters.status} options={LEAD_STATUSES} placeholder="All statuses" />
        <FilterSelect name="source" value={filters.source} options={LEAD_SOURCES} placeholder="All sources" />
      </FilterBar>
      {rows.length ? (
        <TableWrap>
          <thead>
            <tr>
              <th>Lead</th>
              <th>Contact</th>
              <th>Requirement</th>
              <th>Source</th>
              <th>Status</th>
              <th>Received</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.id}>
                <td>
                  <Link href={`/admin/leads/${l.id}`} className="font-semibold text-brand-900 hover:text-accent-600">
                    {l.name}
                  </Link>
                  {l.company && <span className="block text-xs text-ink-500">{l.company}</span>}
                </td>
                <td className="text-ink-600">
                  {l.phone}
                  {l.city && <span className="block text-xs text-ink-500">{l.city}</span>}
                </td>
                <td className="max-w-xs text-ink-600">
                  <span className="line-clamp-2">{l.items?.length ? `${l.items.length} product(s) in basket` : l.subject || l.message || "—"}</span>
                </td>
                <td className="text-ink-600">{titleCase(l.source)}</td>
                <td>
                  <StatusSelect value={l.status} options={LEAD_STATUSES} action={setLeadStatus.bind(null, l.id)} label={`Status for ${l.name}`} />
                </td>
                <td className="whitespace-nowrap text-xs text-ink-500">{formatDateTime(l.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      ) : (
        <div className="rounded-2xl border border-ink-200 bg-white">
          <EmptyState title="No leads found" text={filters.q || filters.status || filters.source ? "Try clearing the filters." : "Website enquiries will appear here."} />
        </div>
      )}
      <Pagination page={filters.page} total={total} basePath="/admin/leads" params={{ q: filters.q, status: filters.status, source: filters.source }} />
    </>
  );
}
