
import type { Metadata } from "next";
import "./globals.css";

import { Navbar } from "@/components/layout/navbar";
import { ThemeProvider } from "@/components/provider/theme-provider";
import { QueryProvider } from "@/components/provider/query-provider";
import { Toaster } from "@/components/ui/toast";
import { SmoothScroll } from "@/components/provider/SmoothScrollProvider";
import { GoogleAuthProvider } from "@/components/provider/google-auth-provider";
import { MaintenanceGuard } from "@/components/system/maintenance-guard";

export const metadata: Metadata = {
  title: "Technova | Premium Electronics",
  description: "Shop the latest laptops, phones, and accessories.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <MaintenanceGuard>
          <GoogleAuthProvider>
            <SmoothScroll>
              <ThemeProvider
                attribute="class"
                defaultTheme="system"
                enableSystem
                disableTransitionOnChange
              >
                <QueryProvider>
                  <Navbar />

                  <main className="min-h-[calc(100vh-4rem)] pb-16 lg:pb-0">
                    {children}
                  </main>

                  <Toaster />
                </QueryProvider>
              </ThemeProvider>
            </SmoothScroll>
          </GoogleAuthProvider>
        </MaintenanceGuard>
      </body>
    </html>
  );
}
