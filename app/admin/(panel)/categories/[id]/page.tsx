import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteCategory } from "@/app/admin/actions/catalog";
import { getAdminCategory } from "@/lib/data/admin";
import { ConfirmAction } from "@/components/admin/client-ui";
import { CategoryForm } from "@/components/admin/forms";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Category" };

export default async function CategoryEditPage({ params }: PageProps<"/admin/categories/[id]">) {
  const { id } = await params;
  const category = id === "new" ? null : await getAdminCategory(id);
  if (id !== "new" && !category) notFound();
  return (
    <>
      <PageHeader
        title={category ? category.name : "Add category"}
        back={{ href: "/admin/categories", label: "Categories" }}
        actions={
          category && (
            <ConfirmAction action={deleteCategory.bind(null, category.id)} confirm={`Delete "${category.name}"? Its products will become uncategorised.`}>
              <Trash2 className="size-4" /> Delete
            </ConfirmAction>
          )
        }
      />
      <CategoryForm key={category?.id ?? "new"} category={category} />
    </>
  );
}
