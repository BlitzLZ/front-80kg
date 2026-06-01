import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kcal Diario",
  description: "Dashboard personal para controlar calorias y macros.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
