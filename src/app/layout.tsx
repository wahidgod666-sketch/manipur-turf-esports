import type { Metadata } from "next";
import { ToastProvider } from "@/components/toast";
import { AuthProvider } from "@/components/auth-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Manipur Turf & Esports",
  description: "Hyperlocal sports and esports in Manipur — Kumbi, Moirang, Bishnupur, Imphal",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col antialiased">
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
