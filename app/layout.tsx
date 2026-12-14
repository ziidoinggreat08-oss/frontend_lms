import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Edu Class - Sistem Manajemen Pembelajaran Terpadu",
  description: "Platform Learning Management System (LMS) terpadu untuk sekolah.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-app text-ink font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
