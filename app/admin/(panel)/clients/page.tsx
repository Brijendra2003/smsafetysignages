import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { toggleClient } from "@/app/admin/actions/content";
import { getAdminClients } from "@/lib/data/admin";
import { initials } from "@/lib/utils";
import { ToggleAction } from "@/components/admin/client-ui";
import { EmptyState, PageHeader, TableWrap } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage() {
  const clients = await getAdminClients();
  return (
    <>
      <PageHeader
        title="Clients"
        sub="Shown in the “Our valued clients” strip."
        actions={
          <Link href="/admin/clients/new" className={buttonClass("primary", "sm")}>
            <Plus className="size-4" /> Add client
          </Link>
        }
      />
      {clients.length ? (
        <TableWrap>
          <thead>
            <tr>
              <th>Order</th>
              <th>Client</th>
              <th>Website</th>
              <th>Visible</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => (
              <tr key={c.id}>
                <td className="w-16 text-ink-500">{c.sort_order}</td>
                <td>
                  <Link href={`/admin/clients/${c.id}`} className="flex items-center gap-3 font-semibold text-brand-900 hover:text-accent-600">
                    <span className="grid size-9 place-items-center rounded-lg bg-brand-900 text-xs font-bold text-white">{initials(c.name)}</span>
                    {c.name}
                  </Link>
                </td>
                <td className="text-ink-600">{c.website ?? "—"}</td>
                <td>
                  <ToggleAction checked={c.is_active} action={toggleClient.bind(null, c.id)} label={`Show ${c.name}`} />
                </td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      ) : (
        <div className="rounded-2xl border border-ink-200 bg-white">
          <EmptyState title="No clients yet" />
        </div>
      )}
    </>
  );
}
