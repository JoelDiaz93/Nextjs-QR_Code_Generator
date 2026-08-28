import type { Metadata } from "next";
import { PreferencesProvider } from "@/hooks/use-preferences";
import { AuthProvider } from "@/features/auth/components/AuthProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "QRFlow", template: "%s · QRFlow" },
  description: "QRFlow is a dynamic QR management and campaign analytics platform built with Next.js and ASP.NET Core.",
  applicationName: "QRFlow",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" suppressHydrationWarning data-scroll-behavior="smooth">
      <body>
        <PreferencesProvider>
          <AuthProvider>{children}</AuthProvider>
        </PreferencesProvider>
      </body>
    </html>
  );
}
