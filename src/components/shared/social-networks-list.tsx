"use client";

import { Share2 } from "lucide-react";
import type { SocialNetworkItem } from "@/types";
import { SOCIAL_PLATFORM_LABEL } from "@/constants";

export interface SocialNetworksListProps {
  items: SocialNetworkItem[];
  className?: string;
}

export default function SocialNetworksList({
  items,
  className = "",
}: SocialNetworksListProps) {
  if (!items || items.length === 0) return null;

  const href = (item: SocialNetworkItem) => {
    if (/^https?:\/\//i.test(item.url)) return item.url;
    if (item.url.startsWith("@")) {
      const handle = item.url.slice(1);
      switch (item.platform) {
        case "instagram":
          return `https://instagram.com/${handle}`;
        case "facebook":
          return `https://facebook.com/${handle}`;
        case "youtube":
          return `https://youtube.com/@${handle}`;
        case "x":
          return `https://x.com/${handle}`;
        case "linkedin":
          return `https://linkedin.com/in/${handle}`;
        case "tiktok":
          return `https://tiktok.com/@${handle}`;
        case "whatsapp":
          return `https://wa.me/${handle.replace(/\D/g, "")}`;
        default:
          return item.url;
      }
    }
    return item.url;
  };

  return (
    <div className={className}>
      <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-widest text-[var(--app-text-dim)] uppercase">
        <Share2 className="h-3.5 w-3.5 text-cyan-400" />
        Redes sociales
      </h3>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item, idx) => (
          <a
            key={idx}
            href={href(item)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-200 transition-all hover:bg-cyan-500/20"
          >
            {SOCIAL_PLATFORM_LABEL[item.platform] ?? item.platform}
          </a>
        ))}
      </div>
    </div>
  );
}
