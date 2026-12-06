import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteClient } from "@/app/admin/actions/content";
import { getAdminClients } from "@/lib/data/admin";
import { ConfirmAction } from "@/components/admin/client-ui";
import { ClientForm } from "@/components/admin/forms";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Client" };

export default async function ClientEditPage({ params }: PageProps<"/admin/clients/[id]">) {
  const { id } = await params;
  const client = id === "new" ? null : ((await getAdminClients()).find((c) => c.id === id) ?? null);
  if (id !== "new" && !client) notFound();
  return (
    <>
      <PageHeader
        title={client ? client.name : "Add client"}
        back={{ href: "/admin/clients", label: "Clients" }}
        actions={
          client && (
            <ConfirmAction action={deleteClient.bind(null, client.id)} confirm={`Delete "${client.name}"?`}>
              <Trash2 className="size-4" /> Delete
            </ConfirmAction>
          )
        }
      />
      <ClientForm key={client?.id ?? "new"} client={client} />
    </>
  );
}
