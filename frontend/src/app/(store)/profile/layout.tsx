import { UserSidebar } from "@/features/profile/user/components/UserSidebar";

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 pb-24 lg:pb-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block lg:w-64 lg:shrink-0">
          <div className="rounded-xl border bg-card p-2 shadow-sm">
            <UserSidebar />
          </div>
        </aside>

        {/* Content */}
        <div className="min-w-0 flex-1 rounded-xl border bg-card p-4 shadow-sm" >{children}</div>
      </div>
    </div>
  );
}