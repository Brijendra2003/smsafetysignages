import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { signOut } from "@/app/admin/actions/auth";
import { getAdmin } from "@/lib/auth";
import { getNavCounts } from "@/lib/data/admin";
import { initials } from "@/lib/utils";
import { Sidebar, SidebarView } from "@/components/admin/sidebar";

async function UserChip() {
  const admin = await getAdmin();
  if (!admin) return null;
  return (
    <div className="flex items-center gap-3 border-t border-white/10 p-4">
      <span className="brand-gradient grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold text-white">{initials(admin.fullName) || "A"}</span>
      <span className="min-w-0 flex-1 text-xs leading-tight">
        <span className="block truncate font-semibold text-white">{admin.fullName}</span>
        <span className="block truncate text-white/50">{admin.email}</span>
      </span>
      <form action={signOut}>
        <button className="grid size-8 place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white" aria-label="Sign out" title="Sign out">
          <LogOut className="size-4" />
        </button>
      </form>
    </div>
  );
}

async function SidebarWithCounts() {
  const counts = await getNavCounts();
  return <Sidebar counts={counts} footer={<UserChip />} />;
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <Suspense fallback={<SidebarView pathname={null} />}>
        <SidebarWithCounts />
      </Suspense>
      <main className="min-w-0 px-4 py-6 sm:px-6 lg:ml-64 lg:px-8 lg:py-8">{children}</main>
    </>
  );
}
