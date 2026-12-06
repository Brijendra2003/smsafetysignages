import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Trash2 } from "lucide-react";
import { deleteProduct } from "@/app/admin/actions/catalog";
import { getAdminCategories, getAdminProduct } from "@/lib/data/admin";
import { ConfirmAction } from "@/components/admin/client-ui";
import { ProductForm } from "@/components/admin/forms";
import { PageHeader } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = { title: "Product" };

/** Handles both /admin/products/new and /admin/products/<id>. */
export default async function ProductEditPage({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const isNew = id === "new";
  const [product, categories] = await Promise.all([isNew ? Promise.resolve(null) : getAdminProduct(id), getAdminCategories()]);
  if (!isNew && !product) notFound();

  return (
    <>
      <PageHeader
        title={product ? product.name : "Add product"}
        back={{ href: "/admin/products", label: "Products" }}
        actions={
          product && (
            <>
              <Link href={`/products/${product.slug}`} target="_blank" className={buttonClass("outline", "sm")}>
                <ExternalLink className="size-4" /> View on site
              </Link>
              <ConfirmAction action={deleteProduct.bind(null, product.id)} confirm={`Delete "${product.name}"? Past orders keep their item names.`}>
                <Trash2 className="size-4" /> Delete
              </ConfirmAction>
            </>
          )
        }
      />
      <ProductForm key={product?.id ?? "new"} product={product} categories={categories} />
    </>
  );
}
