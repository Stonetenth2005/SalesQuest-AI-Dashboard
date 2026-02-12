import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "SalesQuest | Dashboard",
  description: "Advanced Sales Management Dashboard",
};

import { DealProvider } from "@/context/DealContext";
import { HeartBackground } from "@/components/HeartBackground";
import { BlockedOverlay } from "@/components/BlockedOverlay";
import { WarningPopup } from "@/components/WarningPopup";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${outfit.variable} font-sans antialiased bg-[#0a0b0f] text-foreground min-h-screen relative overflow-x-hidden`}>
        {/* Global Ambient Background Decorators */}
        <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent-pink/5 blur-[120px] rounded-full pointer-events-none z-0" />
        <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent-red/5 blur-[120px] rounded-full pointer-events-none z-0" />

        <HeartBackground />

        <DealProvider>
          <div className="relative z-10">
            <Suspense fallback={null}>
              <BlockedOverlay />
              <WarningPopup />
            </Suspense>
            {children}
          </div>
        </DealProvider>
      </body>
    </html>
  );
}
