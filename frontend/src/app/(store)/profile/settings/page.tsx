import { SettingsForm } from "@/features/profile/user/components/SettingsForm";
import { UserMobileTabs } from "@/features/profile/user/components/UserMobileTabs";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div>
      <UserMobileTabs />
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your profile, preferences, and account security.
        </p>
      </header>

      <SettingsForm />
    </div>
  );
}