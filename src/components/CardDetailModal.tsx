import React, { useState, useEffect } from "react";
import { Card } from "../data/cards";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
import { motion } from "framer-motion";
import { useCardImages } from "../contexts/CardImagesContext";

interface CardDetailModalProps {
  card: Card | null;
  isOpen: boolean;
  onClose: () => void;
  landscape?: boolean;
}

const rarityColors = {
  common: "from-slate-200 to-slate-400 text-slate-800 border-slate-300",
  uncommon: "from-emerald-400 to-emerald-600 text-emerald-950 border-emerald-400",
  rare: "from-blue-400 to-blue-700 text-blue-50 border-blue-400",
  legendary: "from-amber-300 via-yellow-500 to-orange-500 text-amber-950 border-amber-300 shadow-[0_0_30px_rgba(251,191,36,0.6)]",
};

const rarityTextOnImage = {
  common: "text-slate-200",
  uncommon: "text-emerald-200",
  rare: "text-blue-100",
  legendary: "text-amber-200",
};

interface CardDetailViewProps {
  card: Card;
  landscape?: boolean;
}

export const CardDetailView: React.FC<CardDetailViewProps> = ({ card, landscape }) => {
  const { imageUrls } = useCardImages();
  const [imgSrc, setImgSrc] = useState<string>("");
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const custom = imageUrls.get(card.id);
    setImgSrc(custom ?? `/cards/${card.id}.jpg`);
    setImgFailed(false);
  }, [card.id, imageUrls]);

  const hasImage = !imgFailed;
  const sizeClass = landscape ? "w-80 sm:w-[28rem] aspect-[3/2]" : "w-72 sm:w-96 aspect-[3/4]";
  const customUrl = imageUrls.get(card.id);

  const handleError = () => {
    if (customUrl) { setImgFailed(true); return; }
    if (imgSrc.endsWith(".jpg")) {
      setImgSrc(`/cards/${card.id}.png`);
    } else {
      setImgFailed(true);
    }
  };

  return (
    <motion.div
          initial={{ scale: 0.8, opacity: 0, rotateY: 90 }}
          animate={{ scale: 1, opacity: 1, rotateY: 0 }}
          exit={{ scale: 0.8, opacity: 0, rotateY: -90 }}
          transition={{ type: "spring", damping: 20, stiffness: 100 }}
          className={`${sizeClass} relative overflow-hidden ${rarityColors[card.rarity].split(" ").filter(c => c.startsWith("shadow-")).join(" ")}`}
        >
          {hasImage ? (
            <>
              <img
                src={imgSrc}
                alt={card.name}
                onError={handleError}
                className="absolute inset-0 w-full h-full object-contain"
              />
              {card.rarity === "legendary" && (
                <motion.div
                  animate={{ backgroundPosition: ["0% 0%", "100% 100%"] }}
                  transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                  className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.3)_50%,transparent_75%)] bg-[length:250%_250%] mix-blend-overlay pointer-events-none"
                />
              )}
            </>
          ) : (
            <div className={`absolute inset-0 bg-gradient-to-br ${rarityColors[card.rarity]} p-6 flex flex-col items-center justify-between`}>
              {card.rarity === "legendary" && (
                <motion.div
                  animate={{ backgroundPosition: ["0% 0%", "100% 100%"] }}
                  transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                  className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.4)_50%,transparent_75%)] bg-[length:250%_250%,100%_100%] mix-blend-overlay pointer-events-none"
                />
              )}
              <div className="w-full flex justify-between items-center text-sm font-bold opacity-70">
                <span>SOAP</span>
                <span>#{card.id}</span>
              </div>
              <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-black/10 flex items-center justify-center border-4 border-white/20 shadow-inner">
                <div className="w-20 h-16 sm:w-24 sm:h-20 rounded-xl bg-white/40 shadow-sm border border-white/50 transform -rotate-12" />
              </div>
              <div className="text-center w-full">
                <h2 className="text-2xl sm:text-3xl font-black mb-2 drop-shadow-md leading-tight">{card.name}</h2>
                <div className="inline-block px-3 py-1 rounded-full bg-black/20 text-xs uppercase tracking-widest font-bold backdrop-blur-sm">
                  {card.rarity}
                </div>
              </div>
            </div>
          )}
    </motion.div>
  );
};

export const CardDetailModal: React.FC<CardDetailModalProps> = ({ card, isOpen, onClose, landscape }) => {
  if (!card) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-lg bg-transparent border-none shadow-none p-0 flex justify-center items-center overflow-visible">
        <DialogTitle className="sr-only">{card.name}</DialogTitle>
        <DialogDescription className="sr-only">Card Details</DialogDescription>
        <CardDetailView card={card} landscape={landscape} />
      </DialogContent>
    </Dialog>
  );
};
