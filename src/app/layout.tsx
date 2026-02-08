import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Geist_Mono } from "next/font/google";
import { ToastContainer } from "@/components/ui/Toast";
import { Providers } from "@/components/auth/Providers";
import { validateEnv } from "@/lib/env";
import "./globals.css";

// Validate environment variables at startup (runs once on server)
validateEnv();

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Hoppin — Discover Live Creators",
  description:
    "Discover live creators — music, art, gaming, cooking, fitness, and more. Watch and support your favorite streamers on Hoppin.",
  openGraph: {
    title: "Hoppin — Discover Live Creators",
    description:
      "Discover live creators — music, art, gaming, cooking, fitness, and more. Watch and support your favorite streamers on Hoppin.",
    siteName: "Hoppin",
    type: "website",
    locale: "en_US",
    url: "https://hoppin.com",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Hoppin — Discover Live Creators",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hoppin — Discover Live Creators",
    description:
      "Discover live creators — music, art, gaming, cooking, fitness, and more. Watch and support your favorite streamers on Hoppin.",
    images: ["/og-image.png"],
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000"
  ),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${geistMono.variable} font-sans antialiased min-h-screen bg-white dark:bg-zinc-950`}
      >
        <Providers>
          {children}
          <ToastContainer />
        </Providers>
      </body>
    </html>
  );
}
