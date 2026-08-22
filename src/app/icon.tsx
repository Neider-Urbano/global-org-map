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
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: "50%",
            display: "flex",
            background: "radial-gradient(circle at 35% 30%, #a5f3fc, #06b6d4)",
          }}
        />
      </div>
    ),
    { ...size },
  );
}
