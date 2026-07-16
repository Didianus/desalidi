import type { Metadata } from "next";
import { Geist, Geist_Mono, Dancing_Script } from "next/font/google";
// @ts-ignore: CSS module type declarations are handled globally in the project
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const dancing = Dancing_Script({
  variable: "--font-dancing",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "Desa LIDI - Website Resmi Pemerintah Desa",
  description:
    "Website resmi Pemerintah Desa LIDI, Kecamatan Rana Mese, Kabupaten Manggarai Timur, Nusa Tenggara Timur. Melayani masyarakat dengan transparan dan profesional.",
  keywords: [
    "Desa LIDI",
    "Pemerintah Desa",
    "Rana Mese",
    "Manggarai Timur",
    "NTT",
    "Layanan Desa",
  ],
  authors: [{ name: "Pemerintah Desa LIDI" }],

  icons: {
    icon: "/logo1.png",
    shortcut: "/logo1.png",
    apple: "/logo1.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${dancing.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
