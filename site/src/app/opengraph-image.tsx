import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site-config";

export const runtime = "nodejs";
export const alt = `${siteConfig.name} — ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px",
          background:
            "linear-gradient(135deg, #1c1917 0%, #0c0a09 60%, #c2410c22 100%)",
          color: "#fafaf9",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              background: "#c2410c",
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
              fontWeight: 800,
            }}
          >
            ▲
          </div>
          <div style={{ fontSize: 28, fontWeight: 600 }}>
            {siteConfig.shortName}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 72,
              fontWeight: 800,
              lineHeight: 1.05,
            }}
          >
            <span>The directory of</span>
            <span style={{ color: "#fb923c" }}>MCP apps.</span>
          </div>
          <div style={{ fontSize: 30, color: "#a8a29e", maxWidth: 900 }}>
            {siteConfig.tagline}
          </div>
        </div>
        <div
          style={{
            fontSize: 24,
            fontFamily: "ui-monospace, monospace",
            color: "#a8a29e",
          }}
        >
          {siteConfig.domain}
        </div>
      </div>
    ),
    { ...size },
  );
}
