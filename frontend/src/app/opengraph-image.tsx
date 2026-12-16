import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.name}: enter your PRR and continue to the official portal`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social preview image, generated at build time. Original artwork, no railway emblems. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "#0b1f3a",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px", fontSize: 32, fontWeight: 700 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 14,
              background: "#ffffff",
              color: "#0b1f3a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0b1f3a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z" />
              <path d="M4 8.5 12 13l8-4.5M12 13v7" />
            </svg>
          </div>
          {siteConfig.name}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.05 }}>Track Your Indian Railways Parcel</div>
          <div style={{ fontSize: 32, color: "#c7dbff" }}>
            Enter your 10-digit PRR and continue to the official tracking portal.
          </div>
        </div>
        <div style={{ fontSize: 24, color: "#9cb3d6" }}>
          Independent assistance app · Not affiliated with Indian Railways
        </div>
      </div>
    ),
    size,
  );
}
