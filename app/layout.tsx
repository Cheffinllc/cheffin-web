import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { siteConfig } from "./site-config";
import ApplicationPromotionPopup from "./application-promotion-popup";
import { AuthProvider } from "@/lib/auth-context";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: siteConfig.title,
  description: siteConfig.description,
  icons: {
    icon: [
      {
        url: "/brand/digital/favicon.svg",
        type: "image/svg+xml",
      },
      {
        url: "/brand/digital/favicon-32.png",
        type: "image/png",
        sizes: "32x32",
      },
      {
        url: "/brand/digital/favicon-16.png",
        type: "image/png",
        sizes: "16x16",
      },
    ],
    apple: [
      {
        url: "/brand/digital/favicon-180.png",
        type: "image/png",
        sizes: "180x180",
      },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        <AuthProvider>
          {children}
          <Suspense fallback={null}>
            <ApplicationPromotionPopup />
          </Suspense>
        </AuthProvider>
      </body>
    </html>
  );
}
