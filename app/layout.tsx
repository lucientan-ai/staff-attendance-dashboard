import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Staff Attendance Dashboard",
  description: "Live daily attendance status pulled from QuickHR",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen text-gray-900">{children}</body>
    </html>
  );
}
