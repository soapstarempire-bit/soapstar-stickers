import React from "react";
import { motion } from "framer-motion";

export type PackVariant = "default" | "common" | "rare";

const VARIANTS: Record<PackVariant, {
  container: string;
  divider: string;
  accent: string;
  emoji: string;
  footer: string;
}> = {
  default: {
    container: "border-indigo-300 bg-gradient-to-b from-indigo-900 via-purple-900 to-indigo-950",
    divider: "bg-indigo-400/40",
    accent: "text-indigo-300",
    emoji: "📦",
    footer: "Devoted Soap Stars",
  },
  common: {
    container: "border-emerald-300 bg-gradient-to-b from-emerald-800 via-teal-900 to-emerald-950",
    divider: "bg-emerald-300/40",
    accent: "text-emerald-200",
    emoji: "🧼",
    footer: "Everyday Soap Stars",
  },
  rare: {
    container: "border-amber-300 bg-gradient-to-b from-amber-700 via-yellow-800 to-amber-950",
    divider: "bg-amber-300/50",
    accent: "text-amber-200",
    emoji: "💎",
    footer: "Boosted Rare Odds",
  },
};

export const PackGraphic: React.FC<{ className?: string; style?: React.CSSProperties; stickerCount?: number; variant?: PackVariant }> = ({ className, style, stickerCount = 5, variant = "default" }) => {
  const v = VARIANTS[variant];
  return (
    <div
      className={`w-44 h-60 border-4 ${v.container} flex flex-col items-center justify-between py-5 px-3 shadow-2xl overflow-hidden relative ${className ?? ""}`}
      style={style}
    >
      <div className="w-full text-center z-10">
        <div className={`text-[9px] uppercase tracking-[0.2em] ${v.accent} font-bold mb-1`}>Sticker Collection</div>
        <div className={`h-px ${v.divider} w-full`} />
      </div>
      <div className="flex flex-col items-center gap-2 z-10">
        <div className="text-4xl drop-shadow-lg">{v.emoji}</div>
        <div className="text-white font-black text-base text-center leading-tight drop-shadow">SOAP OPERA</div>
        <div className={`${v.accent} text-[10px] font-semibold tracking-widest uppercase`}>{stickerCount} stickers inside</div>
      </div>
      <div className="absolute top-[28%] inset-x-0 border-t border-dashed border-white/20" />
      <motion.div
        animate={{ x: ["-100%", "200%"] }}
        transition={{ repeat: Infinity, duration: 2.5, ease: "linear", repeatDelay: 1 }}
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent skew-x-[-20deg] pointer-events-none"
      />
      <div className="w-full z-10">
        <div className={`h-px ${v.divider} w-full mb-2`} />
        <div className={`text-center text-[9px] ${v.accent} font-bold tracking-widest uppercase`}>{v.footer}</div>
      </div>
    </div>
  );
};
