import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

function Ring({ rotate, color }: { rotate: number; color: string }) {
  return (
    <div
      style={{
        position: "absolute",
        top: 44,
        left: 6,
        width: 128,
        height: 52,
        borderRadius: "50%",
        border: `3px solid ${color}`,
        transform: `rotate(${rotate}deg)`,
        display: "flex",
      }}
    />
  );
}

function Dot({
  top,
  left,
  d,
  background,
  glow,
}: {
  top: number;
  left: number;
  d: number;
  background: string;
  glow?: string;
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
        background,
        boxShadow: glow,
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
        <div style={{ position: "relative", width: 140, height: 140, display: "flex" }}>
          <Ring rotate={-25} color="rgba(34,211,238,0.85)" />
          <Ring rotate={25} color="rgba(139,92,246,0.85)" />
          <Dot top={35} left={120} d={16} background="#22d3ee" glow="0 0 18px rgba(34,211,238,0.9)" />
          <Dot top={35} left={4} d={16} background="#8b5cf6" glow="0 0 18px rgba(139,92,246,0.9)" />
          <Dot
            top={57}
            left={57}
            d={26}
            background="radial-gradient(circle at 35% 30%, #a5f3fc, #8b5cf6)"
            glow="0 0 24px rgba(139,92,246,0.75)"
          />
        </div>
      </div>
    ),
    { ...size },
  );
}
