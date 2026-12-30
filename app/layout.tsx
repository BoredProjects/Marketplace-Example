import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";
import "./stylesheets/Shared.css";
import { MarketplaceProvider } from "./MarketplaceContext";
import { TourProvider } from "./Tourcontext";
import TourOverlay from "./comps/Touroverlay";
import TourTrigger from "./comps/Tourtrigger";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const title = "Your Marketplace: storefront and admin demo";
const description =
  "A marketplace demo built with Next.js and React: product catalogue, cart and checkout, plus an admin back office with inventory management, a vendor CRM and order tracking.";

export const metadata: Metadata = {
  // Link previews need a full address for the image; without this it points at localhost.
  metadataBase: new URL("https://marketplace-production-82c0.up.railway.app"),
  title,
  description,
  openGraph: { title, description, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${dmSans.variable} antialiased`}>
        <MarketplaceProvider>
          <TourProvider>
            {children}
            <TourOverlay />
            <TourTrigger />
          </TourProvider>
        </MarketplaceProvider>
      </body>
    </html>
  );
}
