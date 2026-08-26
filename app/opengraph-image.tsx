import { ImageResponse } from "next/og";

import { APP_NAME, APP_TAGLINE } from "@/lib/config";

export const runtime = "edge";
export const alt = "ANTISTAGNANT — The operating system for human excellence.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#1c1a16",
          color: "#f3efe6",
          padding: "72px 80px",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          <div
            style={{
              color: "#c4a35a",
              fontSize: 18,
              letterSpacing: 10,
              textTransform: "uppercase",
              fontFamily: "ui-sans-serif, system-ui, sans-serif",
            }}
          >
            A movement against stagnation
          </div>
          <div style={{ fontSize: 76, letterSpacing: 8, lineHeight: 1 }}>
            {APP_NAME}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div
            style={{
              width: 120,
              height: 1,
              background: "#c4a35a",
              opacity: 0.7,
            }}
          />
          <div
            style={{
              fontSize: 28,
              color: "#b9b19f",
              fontFamily: "ui-sans-serif, system-ui, sans-serif",
            }}
          >
            {APP_TAGLINE}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
