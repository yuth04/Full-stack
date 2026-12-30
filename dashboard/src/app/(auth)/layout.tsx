import BrandingSection from "@/features/auth/components/BrandingSection";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left Branding Section — shared across all auth pages */}
      <BrandingSection />

      {/* Right content */}
      <div className="flex items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-md space-y-8">{children}</div>
      </div>
    </div>
  );
}
