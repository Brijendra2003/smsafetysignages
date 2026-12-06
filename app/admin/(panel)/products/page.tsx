import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { toggleProduct } from "@/app/admin/actions/catalog";
import { getAdminCategories, getAdminProducts } from "@/lib/data/admin";
import { formatINR } from "@/lib/utils";
import { ToggleAction } from "@/components/admin/client-ui";
import { EmptyState, FilterBar, FilterSelect, PageHeader, Pagination, pageParam, strParam, TableWrap } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";
import { ProductVisual } from "@/components/ui/product-visual";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsAdminPage({ searchParams }: PageProps<"/admin/products">) {
  const sp = await searchParams;
  const filters = { q: strParam(sp.q), category: strParam(sp.category), page: pageParam(sp.page) };
  const [{ rows, total }, categories] = await Promise.all([getAdminProducts(filters), getAdminCategories()]);

  return (
    <>
      <PageHeader
        title="Products"
        sub="Changes go live on the website immediately."
        actions={
          <Link href="/admin/products/new" className={buttonClass("primary", "sm")}>
            <Plus className="size-4" /> Add product
          </Link>
        }
      />
      <FilterBar action="/admin/products" q={filters.q}>
        <FilterSelect name="category" value={filters.category} options={categories.map((c) => ({ value: c.id, label: c.name }))} placeholder="All categories" />
      </FilterBar>
      {rows.length ? (
        <TableWrap>
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th className="text-right">Price</th>
              <th>Featured</th>
              <th>Visible</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>
                  <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                    <span className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-ink-200">
                      <ProductVisual name={p.name} slug={p.slug} categorySlug={p.category?.slug} image={p.images?.[0]} sizes="48px" className="absolute inset-0" />
                    </span>
                    <span>
                      <span className="block font-semibold text-brand-900 hover:text-accent-600">{p.name}</span>
                      <span className="block text-xs text-ink-500">
                        /{p.slug}
                        {p.badge && ` · ${p.badge}`}
                      </span>
                    </span>
                  </Link>
                </td>
                <td className="text-ink-600">{p.category?.name ?? "—"}</td>
                <td className="text-right">{p.price !== null ? formatINR(p.price) : <span className="text-ink-400">On request</span>}</td>
                <td>
                  <ToggleAction checked={p.is_featured} action={toggleProduct.bind(null, p.id, "is_featured")} label={`Feature ${p.name}`} />
                </td>
                <td>
                  <ToggleAction checked={p.is_active} action={toggleProduct.bind(null, p.id, "is_active")} label={`Show ${p.name}`} />
                </td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      ) : (
        <div className="rounded-2xl border border-ink-200 bg-white">
          <EmptyState title="No products found" action={<Link href="/admin/products/new" className={buttonClass("primary", "sm")}>Add product</Link>} />
        </div>
      )}
      <Pagination page={filters.page} total={total} basePath="/admin/products" params={{ q: filters.q, category: filters.category }} />
    </>
  );
}
