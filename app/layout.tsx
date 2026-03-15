import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./CartContext";
import { TourProvider } from "./Tourcontext";
import TourOverlay from "./comps/Touroverlay";
import TourTrigger from "./comps/Tourtrigger";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Your Marketplace",
  description: "Marketplace MVP showcase",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <CartProvider>
          <TourProvider>
            {children}
            <TourOverlay />
            <TourTrigger />
          </TourProvider>
        </CartProvider>
      </body>
    </html>
  );
}