import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_JP, Space_Grotesk } from "next/font/google";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import "./globals.css";
import { Toaster } from "sonner";
import { AppProviders } from "@/app/providers";
import { GlobalHeader } from "@/components/global-header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "カケイボ | 家計ダッシュボード",
  description: "収支をすばやく記録・可視化するカケイボ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${notoSansJp.variable} ${spaceGrotesk.variable} antialiased`}
      >
        <NuqsAdapter>
          <AppProviders>
            <GlobalHeader />
            {children}
            <Toaster richColors position="bottom-left" closeButton />
          </AppProviders>
        </NuqsAdapter>
      </body>
    </html>
  );
}
