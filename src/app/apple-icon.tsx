import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

function Node({
  top,
  left,
  d,
}: {
  top: number;
  left: number;
  d: number;
}) {
  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        width: d,
        height: d,
        borderRadius: "50%",
        display: "flex",
        background: "radial-gradient(circle at 35% 30%, #a5f3fc, #06b6d4)",
        boxShadow: "0 0 18px rgba(34,211,238,0.85)",
      }}
    />
  );
}

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0b1120 0%, #16233d 100%)",
        }}
      >
        <div
          style={{
            position: "relative",
            width: 120,
            height: 100,
            display: "flex",
          }}
        >
          {/* connecting lines */}
          <div
            style={{
              position: "absolute",
              top: 46,
              left: 20,
              width: 44,
              height: 3,
              background: "rgba(34,211,238,0.7)",
              transform: "rotate(18deg)",
              display: "flex",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 46,
              left: 58,
              width: 44,
              height: 3,
              background: "rgba(34,211,238,0.7)",
              transform: "rotate(-18deg)",
              display: "flex",
            }}
          />

          <Node top={0} left={50} d={20} />
          <Node top={62} left={0} d={16} />
          <Node top={62} left={100} d={16} />
        </div>
      </div>
    ),
    { ...size },
  );
}
