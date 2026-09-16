export default function OrbitaMark({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="orbita-core" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <g transform="rotate(-25 16 16)">
        <ellipse cx="16" cy="16" rx="13" ry="5.2" stroke="#22d3ee" strokeOpacity="0.8" strokeWidth="1.6" />
        <circle cx="28.2" cy="17.7" r="2.1" fill="#22d3ee" />
      </g>
      <g transform="rotate(25 16 16)">
        <ellipse cx="16" cy="16" rx="13" ry="5.2" stroke="#8b5cf6" strokeOpacity="0.8" strokeWidth="1.6" />
        <circle cx="3.8" cy="14.3" r="2.1" fill="#8b5cf6" />
      </g>
      <circle cx="16" cy="16" r="3.6" fill="url(#orbita-core)" />
    </svg>
  );
}
