import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0b1120 0%, #142238 100%)",
          borderRadius: 8,
          border: "1px solid rgba(34,211,238,0.5)",
        }}
      >
        <div style={{ position: "relative", width: 22, height: 22, display: "flex" }}>
          <div
            style={{
              position: "absolute",
              top: 6.5,
              left: 1,
              width: 20,
              height: 9,
              borderRadius: "50%",
              border: "1.6px solid rgba(34,211,238,0.9)",
              transform: "rotate(-22deg)",
              display: "flex",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 7,
              left: 7,
              width: 8,
              height: 8,
              borderRadius: "50%",
              display: "flex",
              background: "radial-gradient(circle at 35% 30%, #a5f3fc, #8b5cf6)",
            }}
          />
        </div>
      </div>
    ),
    { ...size },
  );
}
