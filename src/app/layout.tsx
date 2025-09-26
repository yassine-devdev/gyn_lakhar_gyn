import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { PerformanceMonitor } from "@/components/PerformanceMonitor";
import { generateMetadata } from "@/lib/seo";

// Enhanced metadata using our SEO system
export const metadata: Metadata = generateMetadata({
  title: "GROW YouR NEED",
  description: "A Unified Digital Ecosystem - Educational Technology Platform for Modern Learning",
  keywords: ["education", "technology", "learning", "digital ecosystem", "platform"],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-background text-foreground">
        <Providers>
          {children}
          <PerformanceMonitor />
        </Providers>
      </body>
    </html>
  );
}
