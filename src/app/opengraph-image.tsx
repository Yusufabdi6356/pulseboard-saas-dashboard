import { ImageResponse } from "next/og";

export const alt = "Pulseboard: SaaS revenue analytics";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const LINE = "M0,250 L120,236 L240,214 L360,206 L480,170 L600,150 L720,118 L840,96 L960,60";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", padding: 72, color: "#fff", fontFamily: "sans-serif", background: "linear-gradient(135deg, #7c5cff 0%, #ff5fa2 55%, #ffb547 100%)" }}>
        <div style={{ fontSize: 36, fontWeight: 800 }}>Pulseboard</div>
        <div style={{ marginTop: 20, fontSize: 72, fontWeight: 800, letterSpacing: -2 }}>Subscription revenue, at a glance.</div>
        <svg width="1056" height="270" viewBox="0 0 960 270" style={{ marginTop: 30 }}>
          <path d={LINE} fill="none" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    ),
    size,
  );
}
