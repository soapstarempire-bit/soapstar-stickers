import React, { useState } from "react";
import { Card } from "../data/cards";
import { motion } from "framer-motion";
import { useCardImages } from "../contexts/CardImagesContext";

interface CardSlotProps {
  card?: Card;
  isUnlocked: boolean;
  onClick: () => void;
  landscape?: boolean;
  isPending?: boolean;
  onStickIn?: () => void;
}

const rarityBorder = {
  common: "border-slate-300",
  uncommon: "border-emerald-400",
  rare: "border-blue-400",
  legendary: "border-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.5)]",
};

const rarityGradient = {
  common: "from-slate-200 to-slate-400 text-slate-800",
  uncommon: "from-emerald-400 to-emerald-600 text-emerald-950",
  rare: "from-blue-400 to-blue-700 text-blue-50",
  legendary: "from-amber-300 via-yellow-500 to-orange-500 text-amber-950",
};

const rarityRing = {
  common: "",
  uncommon: "shadow-[0_0_12px_rgba(52,211,153,0.45)]",
  rare: "shadow-[0_0_14px_rgba(96,165,250,0.55)]",
  legendary: "shadow-[0_0_20px_rgba(251,191,36,0.75)]",
};

const LockedSlot: React.FC<{ aspectClass: string; cardId?: number }> = ({ aspectClass, cardId }) => {
  return (
    <div
      className={`w-full ${aspectClass} relative flex items-center justify-center cursor-default bg-slate-900/50 border border-dashed border-white/15 shadow-[inset_0_2px_10px_rgba(0,0,0,0.6)]`}
    >
      {/* photo-mount corners */}
      <span className="absolute top-1 left-1 w-2.5 h-2.5 border-t border-l border-amber-200/25" />
      <span className="absolute top-1 right-1 w-2.5 h-2.5 border-t border-r border-amber-200/25" />
      <span className="absolute bottom-1 left-1 w-2.5 h-2.5 border-b border-l border-amber-200/25" />
      <span className="absolute bottom-1 right-1 w-2.5 h-2.5 border-b border-r border-amber-200/25" />
      <div className="flex flex-col items-center gap-1 select-none">
        <span className="text-2xl font-black text-white/15 leading-none">
          {cardId ? `#${cardId}` : "?"}
        </span>
        <span className="text-[7px] uppercase tracking-[0.2em] font-bold text-white/15">Empty</span>
      </div>
    </div>
  );
};

const PendingSlot: React.FC<{
  card: Card;
  aspectClass: string;
  src: string;
  hasImage: boolean;
  onError: () => void;
  onStickIn: () => void;
}> = ({ card, aspectClass, src, hasImage, onError, onStickIn }) => {
  const [sticking, setSticking] = useState(false);

  const handleClick = () => {
    if (sticking) return;
    setSticking(true);
  };

  return (
    <motion.div
      onClick={handleClick}
      data-testid={`pending-slot-${card.id}`}
      className={`w-full ${aspectClass} relative cursor-pointer`}
      style={{ transformOrigin: "50% 90%" }}
      initial={{ rotate: -2 }}
      animate={
        sticking
          ? {
              // peel up, hang, then slam down with a squash-and-settle
              rotate: [-2, -7, -7, 0, 0],
              scale: [1, 1.16, 1.16, 0.9, 1],
              y: [0, -14, -14, 3, 0],
            }
          : { rotate: [-2, 2, -2], y: [0, -3, 0] }
      }
      transition={
        sticking
          ? { duration: 0.7, ease: "easeInOut", times: [0, 0.28, 0.45, 0.72, 1] }
          : { repeat: Infinity, duration: 2.4, ease: "easeInOut" }
      }
      whileHover={sticking ? undefined : { scale: 1.06 }}
      whileTap={sticking ? undefined : { scale: 0.94 }}
      onAnimationComplete={() => {
        if (sticking) onStickIn();
      }}
    >
      {/* peel shadow / glow lifting the sticker off the page */}
      <motion.div
        className="absolute -inset-0.5 bg-amber-300/30 blur-md pointer-events-none"
        animate={
          sticking
            ? { opacity: [0.4, 0.7, 0, 0.9, 0], scale: [1, 1.05, 1.05, 1.2, 1] }
            : { opacity: [0.25, 0.55, 0.25] }
        }
        transition={
          sticking
            ? { duration: 0.7, ease: "easeOut", times: [0, 0.28, 0.45, 0.72, 1] }
            : { repeat: Infinity, duration: 2.4, ease: "easeInOut" }
        }
      />

      {/* drop shadow under the sticker that deepens while it is lifted */}
      <motion.div
        className="absolute left-1/2 -translate-x-1/2 -bottom-2 h-2 w-[70%] rounded-full bg-black/60 blur-md pointer-events-none"
        animate={sticking ? { opacity: [0.3, 0.7, 0.7, 0.15, 0.3], scaleX: [1, 0.7, 0.7, 1.15, 1] } : { opacity: 0.3 }}
        transition={sticking ? { duration: 0.7, ease: "easeOut", times: [0, 0.28, 0.45, 0.72, 1] } : undefined}
      />

      <motion.div
        className="absolute inset-0 overflow-hidden border-2 border-dashed border-amber-300/80 shadow-[0_10px_24px_rgba(0,0,0,0.5)]"
        animate={sticking ? { borderColor: ["rgba(252,211,77,0.8)", "rgba(252,211,77,0)"] } : {}}
        transition={sticking ? { duration: 0.5, ease: "easeOut" } : undefined}
      >
        {hasImage ? (
          <img
            src={src}
            alt={card.name}
            onError={onError}
            decoding="sync"
            className="absolute inset-0 w-full h-full object-contain"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center text-white font-bold text-xs text-center p-2">
            {card.name}
          </div>
        )}

        {/* dim veil so it reads as "not yet placed" — clears as it sticks in */}
        <motion.div
          className="absolute inset-0 bg-slate-950/35 pointer-events-none"
          animate={sticking ? { opacity: 0 } : { opacity: 1 }}
          transition={sticking ? { duration: 0.4, ease: "easeOut" } : undefined}
        />

        {/* shine sweep that flashes across as it slaps down */}
        {sticking && (
          <motion.div
            className="absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent pointer-events-none"
            initial={{ left: "-60%" }}
            animate={{ left: ["-60%", "-60%", "120%"] }}
            transition={{ duration: 0.7, ease: "easeOut", times: [0, 0.45, 0.85] }}
          />
        )}
      </motion.div>

      {/* burst ring that pops on impact */}
      {sticking && (
        <motion.div
          className="absolute inset-0 border-2 border-amber-300 pointer-events-none"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: [0, 0, 0.9, 0], scale: [0.9, 0.9, 1.25, 1.4] }}
          transition={{ duration: 0.7, ease: "easeOut", times: [0, 0.45, 0.62, 1] }}
        />
      )}

      {/* NEW corner flag — fades away once placed */}
      <motion.div
        className="absolute -top-1.5 -right-1.5 z-20 px-1.5 py-0.5 bg-amber-400 text-slate-950 text-[8px] font-black uppercase tracking-wider shadow-[0_2px_6px_rgba(0,0,0,0.5)] rotate-6 pointer-events-none"
        animate={sticking ? { opacity: 0, scale: 0.6, y: -4 } : { opacity: 1 }}
        transition={sticking ? { duration: 0.3, ease: "easeOut" } : undefined}
      >
        New
      </motion.div>

      {/* tap-to-stick hint */}
      {!sticking && (
        <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 to-transparent pt-4 pb-1 text-center pointer-events-none">
          <span className="text-amber-200 text-[8px] font-black uppercase tracking-[0.15em] drop-shadow">
            Tap to stick in
          </span>
        </div>
      )}
    </motion.div>
  );
};

export const CardSlot: React.FC<CardSlotProps> = ({ card, isUnlocked, onClick, landscape, isPending, onStickIn }) => {
  const { imageUrls } = useCardImages();
  // Resolve the src synchronously on first render (lazy initializer) so a cached
  // image paints immediately instead of after an extra effect-driven render.
  const [imgSrc, setImgSrc] = useState<string | null>(() => {
    if (!card) return null;
    return imageUrls.get(card.id) ?? `/cards/${card.id}.jpg`;
  });
  const [imgFailed, setImgFailed] = useState(false);
  const aspectClass = landscape ? "aspect-[3/2]" : "aspect-[3/4]";

  // Keep in sync when the card changes or an uploaded image becomes available.
  React.useEffect(() => {
    if (card) {
      const custom = imageUrls.get(card.id);
      setImgSrc(custom ?? `/cards/${card.id}.jpg`);
      setImgFailed(false);
    }
  }, [card?.id, imageUrls]);

  if (!card) {
    return <LockedSlot aspectClass={aspectClass} cardId={undefined} />;
  }

  const customUrl = imageUrls.get(card.id);
  const src = imgSrc ?? customUrl ?? `/cards/${card.id}.jpg`;
  const hasImage = !imgFailed;

  const handleError = () => {
    if (customUrl) { setImgFailed(true); return; }
    if (src.endsWith(".jpg")) {
      setImgSrc(`/cards/${card.id}.png`);
    } else {
      setImgFailed(true);
    }
  };

  if (isPending) {
    return (
      <PendingSlot
        card={card}
        aspectClass={aspectClass}
        src={src}
        hasImage={hasImage}
        onError={handleError}
        onStickIn={() => onStickIn?.()}
      />
    );
  }

  if (!isUnlocked) {
    return <LockedSlot aspectClass={aspectClass} cardId={card.id} />;
  }

  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -5 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      data-testid={`card-slot-${card.id}`}
      className={`w-full ${aspectClass} relative overflow-hidden cursor-pointer ${rarityRing[card.rarity]}`}
    >
      {hasImage ? (
        <>
          <img
            src={src}
            alt={card.name}
            onError={handleError}
            decoding="sync"
            className="absolute inset-0 w-full h-full object-contain"
          />
          {(card.rarity === "legendary" || card.rarity === "rare") && (
            <div className="absolute inset-0 pointer-events-none z-10 bg-[linear-gradient(115deg,transparent_35%,rgba(255,255,255,0.35)_50%,transparent_65%)] bg-[length:250%_100%] animate-[foil-sweep_3.5s_linear_infinite] mix-blend-overlay" />
          )}
          <div className="absolute top-1 right-1 px-1 py-0.5 bg-black/50 text-white text-[9px] font-black leading-none rounded-sm z-20 pointer-events-none">
            #{card.id}
          </div>
        </>
      ) : (
        <div className={`absolute inset-0 bg-gradient-to-br ${rarityGradient[card.rarity]} p-3 flex flex-col items-center justify-between`}>
          {card.rarity === "legendary" && (
            <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/40 to-white/0 opacity-50 mix-blend-overlay pointer-events-none" />
          )}
          <div className="w-full text-right text-xs font-bold opacity-70">#{card.id}</div>
          <div className="text-center font-bold text-sm leading-tight px-1 z-10 drop-shadow-sm">
            {card.name}
          </div>
          <div className="text-[10px] uppercase tracking-wider font-bold opacity-80 z-10">
            {card.rarity}
          </div>
        </div>
      )}
    </motion.div>
  );
};
