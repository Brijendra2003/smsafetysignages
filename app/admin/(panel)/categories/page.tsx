import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { toggleCategory } from "@/app/admin/actions/catalog";
import { getAdminCategories } from "@/lib/data/admin";
import { ToggleAction } from "@/components/admin/client-ui";
import { EmptyState, PageHeader, TableWrap } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const categories = await getAdminCategories();
  return (
    <>
      <PageHeader
        title="Categories"
        sub="Shown as the “Shop by Category” circles and catalogue filters."
        actions={
          <Link href="/admin/categories/new" className={buttonClass("primary", "sm")}>
            <Plus className="size-4" /> Add category
          </Link>
        }
      />
      {categories.length ? (
        <TableWrap>
          <thead>
            <tr>
              <th>Order</th>
              <th>Name</th>
              <th>Tagline</th>
              <th>Visible</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td className="w-16 text-ink-500">{c.sort_order}</td>
                <td>
                  <Link href={`/admin/categories/${c.id}`} className="font-semibold text-brand-900 hover:text-accent-600">
                    {c.name}
                  </Link>
                  <span className="block text-xs text-ink-500">/{c.slug}</span>
                </td>
                <td className="text-ink-600">{c.tagline ?? "—"}</td>
                <td>
                  <ToggleAction checked={c.is_active} action={toggleCategory.bind(null, c.id)} label={`Show ${c.name}`} />
                </td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      ) : (
        <div className="rounded-2xl border border-ink-200 bg-white">
          <EmptyState title="No categories yet" />
        </div>
      )}
    </>
  );
}
