import { AppSidebar } from "@/components/app-sidebar";
import GlobalHeader from "@/components/dashboard/global-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AuthGuard } from "@/components/auth/auth-guard";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider defaultOpen>
      <AppSidebar />
      <SidebarInset>
        <GlobalHeader />
        <AuthGuard>{children}</AuthGuard>
      </SidebarInset>
    </SidebarProvider>
  );
}
