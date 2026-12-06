import type { Metadata } from "next";
import { getAdminSettings } from "@/lib/data/admin";
import { isCloudinaryConfigured } from "@/lib/env";
import { SettingsForm } from "@/components/admin/forms";
import { PageHeader, SetupNotice } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const settings = await getAdminSettings();
  return (
    <>
      <PageHeader title="Settings" sub="Contact details, social links and homepage stats used across the website." />
      {!isCloudinaryConfigured() && (
        <div className="mb-6">
          <SetupNotice what="Cloudinary (image uploads)" />
        </div>
      )}
      <SettingsForm key={JSON.stringify(settings)} settings={settings} />
    </>
  );
}
