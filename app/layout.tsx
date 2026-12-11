import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/Toast";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://pa-alla.vercel.app"),
  title: "Pa'llá — Envía lo justo, sin quedarte corto",
  description: "Calcula cuánto puedes enviar a tu familia sin quedarte corto. Tu familia lo ve en tiempo real.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${bricolage.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <ToastProvider>
          <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-4">{children}</div>
        </ToastProvider>
      </body>
    </html>
  );
}
