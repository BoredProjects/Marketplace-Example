import { ImageResponse } from "next/og";

// The preview image shown when the site's link is shared (LinkedIn, Slack, iMessage…).
export const alt = "Your Marketplace: storefront and admin demo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const features = ["Product catalogue", "Cart & checkout", "Inventory admin", "Vendor CRM", "Order tracking"];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#111827",
          color: "#fff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 32, color: "#a5b4fc", letterSpacing: 4 }}>
          YOUR MARKET
        </div>
        <div style={{ fontSize: 72, fontWeight: 700, marginTop: 28, lineHeight: 1.05 }}>
          Storefront + admin back office
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 48 }}>
          {features.map((f) => (
            <div
              key={f}
              style={{
                display: "flex",
                fontSize: 28,
                padding: "10px 24px",
                borderRadius: 999,
                border: "2px solid rgba(255,255,255,0.25)",
                color: "#e5e7eb",
              }}
            >
              {f}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", marginTop: 56, fontSize: 26, color: "#9ca3af" }}>
          Built with Next.js, React and TypeScript
        </div>
      </div>
    ),
    size
  );
}
