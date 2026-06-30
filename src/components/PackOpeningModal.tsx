import React, { useState, useEffect, useRef } from "react";
import { Card, CARDS } from "../data/cards";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
import { motion, AnimatePresence } from "framer-motion";
import { useCardImages } from "../contexts/CardImagesContext";
import { PackGraphic, PackVariant } from "./PackGraphic";

interface PackOpeningModalProps {
  cardIds: number[];
  isOpen: boolean;
  onClose: () => void;
  onFinished: (ids: number[]) => void;
  variant?: PackVariant;
}

type Stage = "pack" | "shaking" | "tearing" | "stack" | "done";
type CardPhase = "facedown" | "faceup" | "gone";

const rarityGlow = {
  common: "shadow-[0_0_30px_rgba(200,200,200,0.4)]",
  uncommon: "shadow-[0_0_30px_rgba(52,211,153,0.6)]",
  rare: "shadow-[0_0_30px_rgba(96,165,250,0.6)]",
  legendary: "shadow-[0_0_50px_rgba(251,191,36,0.9)]",
};

const TOP_CLIP =
  "polygon(0% 0%, 100% 0%, 100% 32%, 96% 27%, 92% 33%, 88% 26%, 84% 32%, 80% 25%, 76% 31%, 72% 24%, 68% 30%, 64% 23%, 60% 29%, 56% 22%, 52% 28%, 48% 21%, 44% 27%, 40% 20%, 36% 26%, 32% 19%, 28% 25%, 24% 18%, 20% 24%, 16% 17%, 12% 23%, 8% 16%, 4% 22%, 0% 25%)";
const BOTTOM_CLIP =
  "polygon(0% 25%, 4% 22%, 8% 28%, 12% 21%, 16% 27%, 20% 20%, 24% 26%, 28% 19%, 32% 25%, 36% 18%, 40% 24%, 44% 17%, 48% 23%, 52% 16%, 56% 22%, 60% 15%, 64% 21%, 68% 14%, 72% 20%, 76% 13%, 80% 19%, 84% 12%, 88% 18%, 92% 11%, 96% 17%, 100% 14%, 100% 100%, 0% 100%)";

const CardBackImg: React.FC<{ className?: string }> = ({ className }) => {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <div className={`bg-black flex items-center justify-center ${className ?? ""}`}>
      <span className="text-4xl">⭐</span>
    </div>
  ) : (
    <img
      src="/cards/card-back.jpg"
      alt="Card back"
      onError={() => setFailed(true)}
      className={`object-contain ${className ?? ""}`}
    />
  );
};

export const PackOpeningModal: React.FC<PackOpeningModalProps> = ({ cardIds, isOpen, onClose, onFinished, variant = "default" }) => {
  const { imageUrls } = useCardImages();
  const [stage, setStage] = useState<Stage>("pack");
  const [topIndex, setTopIndex] = useState(0);
  const [cardPhase, setCardPhase] = useState<CardPhase>("facedown");
  const [imgSrc, setImgSrc] = useState("");
  const [imgFailed, setImgFailed] = useState(false);
  const [resolvedSrcs, setResolvedSrcs] = useState<Map<number, string>>(new Map());
  const finishedRef = useRef(false);

  const cards = cardIds.map(id => CARDS.find(c => c.id === id)!).filter(Boolean) as Card[];
  const topCard = cards[topIndex];
  const remainingCount = cards.length - topIndex;

  useEffect(() => {
    if (isOpen) {
      setStage("pack");
      setTopIndex(0);
      setCardPhase("facedown");
      setImgSrc("");
      setImgFailed(false);
      finishedRef.current = false;
    }
  }, [isOpen]);

  // Preload & resolve all pack images up-front (jpg→png) so they're cached & instant on flip
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    const resolve = (id: number): Promise<[number, string]> => {
      const custom = imageUrls.get(id);
      if (custom) return Promise.resolve([id, custom]);
      return new Promise((res) => {
        const jpg = `/cards/${id}.jpg`;
        const png = `/cards/${id}.png`;
        const probe = (url: string, onFail: () => void) => {
          const img = new Image();
          img.onload = () => res([id, url]);
          img.onerror = onFail;
          img.src = url;
        };
        probe(jpg, () => probe(png, () => res([id, jpg])));
      });
    };

    Promise.all(cardIds.map(resolve)).then((entries) => {
      if (!cancelled) setResolvedSrcs(new Map(entries));
    });

    return () => { cancelled = true; };
  }, [isOpen, cardIds, imageUrls]);

  useEffect(() => {
    if (topCard) {
      const resolved = resolvedSrcs.get(topCard.id);
      const custom = imageUrls.get(topCard.id);
      setImgSrc(resolved ?? custom ?? `/cards/${topCard.id}.jpg`);
      setImgFailed(false);
    }
  }, [topIndex, resolvedSrcs, imageUrls]);

  const handlePackTap = () => {
    if (stage !== "pack") return;
    setStage("shaking");
    setTimeout(() => {
      setStage("tearing");
      setTimeout(() => setStage("stack"), 800);
    }, 400);
  };

  const handleCardTap = () => {
    if (cardPhase === "facedown") {
      setCardPhase("faceup");
    } else if (cardPhase === "faceup") {
      setCardPhase("gone");
    }
  };

  const handleCardGone = () => {
    const next = topIndex + 1;
    if (next >= cards.length) {
      if (!finishedRef.current) {
        finishedRef.current = true;
        onFinished(cardIds);
      }
      setStage("done");
    } else {
      setTopIndex(next);
      setCardPhase("facedown");
    }
  };

  const handleClose = () => {
    if (!finishedRef.current) {
      finishedRef.current = true;
      onFinished(cardIds);
    }
    onClose();
  };

  const isPackStage = stage === "pack" || stage === "shaking" || stage === "tearing";

  const CARD_W = "13rem";
  const CARD_ASPECT = "3/4";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) handleClose(); }}>
      <DialogContent className="bg-black/95 border-none shadow-none max-w-xs sm:max-w-sm w-full rounded-3xl overflow-hidden p-0">
        <DialogTitle className="sr-only">Pack Opening</DialogTitle>
        <DialogDescription className="sr-only">Opening a pack of cards</DialogDescription>

        <div className="relative flex flex-col items-center justify-center min-h-[520px] px-6 py-8 overflow-hidden">

          {/* White flash */}
          <AnimatePresence>
            {stage === "tearing" && (
              <motion.div
                key="flash"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.9, 0] }}
                transition={{ duration: 0.6, times: [0, 0.3, 1] }}
                className="absolute inset-0 bg-white rounded-3xl z-30 pointer-events-none"
              />
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">

            {/* ── PACK / SHAKING / TEARING ── */}
            {isPackStage && (
              <motion.div
                key="pack-container"
                initial={{ scale: 0.7, y: 60, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", damping: 14, stiffness: 120 }}
                className="flex flex-col items-center gap-6"
              >
                <div className="relative" style={{ width: "11rem", height: "15rem" }}>
                  {(stage === "pack" || stage === "shaking") && (
                    <motion.div
                      animate={
                        stage === "shaking"
                          ? { rotate: [0, -4, 4, -4, 4, -2, 2, 0], scale: [1, 1.02, 1.02, 1.02, 1.02, 1, 1] }
                          : { y: [0, -6, 0] }
                      }
                      transition={
                        stage === "shaking"
                          ? { duration: 0.4, ease: "easeInOut" }
                          : { repeat: Infinity, duration: 2, ease: "easeInOut" }
                      }
                      onClick={handlePackTap}
                      data-testid="button-open-pack"
                      className="absolute inset-0 cursor-pointer"
                    >
                      <motion.div
                        animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.1, 1] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="absolute inset-0 rounded-2xl bg-indigo-500 blur-2xl -z-10"
                      />
                      <PackGraphic variant={variant} />
                    </motion.div>
                  )}
                  {stage === "tearing" && (
                    <>
                      <motion.div
                        initial={{ y: 0, rotate: 0, opacity: 1 }}
                        animate={{ y: -260, rotate: -25, opacity: 0 }}
                        transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
                        className="absolute inset-0 z-10"
                        style={{ clipPath: TOP_CLIP }}
                      >
                        <PackGraphic variant={variant} />
                      </motion.div>
                      <motion.div
                        initial={{ y: 0, opacity: 1 }}
                        animate={{ y: 120, opacity: 0 }}
                        transition={{ duration: 0.7, delay: 0.1, ease: "easeIn" }}
                        className="absolute inset-0"
                        style={{ clipPath: BOTTOM_CLIP }}
                      >
                        <PackGraphic variant={variant} />
                      </motion.div>
                    </>
                  )}
                </div>
                {stage === "pack" && (
                  <motion.p
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="text-white/70 text-sm font-semibold tracking-wide"
                  >
                    Tap to tear open
                  </motion.p>
                )}
              </motion.div>
            )}

            {/* ── CARD STACK ── */}
            {stage === "stack" && topCard && (
              <motion.div
                key="stack"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", damping: 16, stiffness: 120 }}
                className="flex flex-col items-center gap-6"
              >
                {/* Progress dots */}
                <div className="flex gap-2">
                  {cards.map((_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                        i < topIndex ? "bg-indigo-400" : i === topIndex ? "bg-white" : "bg-white/20"
                      }`}
                    />
                  ))}
                </div>

                {/* Stack area */}
                <div
                  style={{ position: "relative", width: CARD_W, aspectRatio: CARD_ASPECT }}
                  onClick={handleCardTap}
                  data-testid={`button-reveal-card-${topIndex}`}
                  className="cursor-pointer"
                >
                  {/* Cards below (depth stack) — rendered bottom-to-top */}
                  {Array.from({ length: Math.min(remainingCount - 1, 4) }, (_, i) => {
                    const depth = Math.min(remainingCount - 1, 4) - 1 - i;
                    const yPx = (depth + 1) * 7;
                    const sc = 1 - (depth + 1) * 0.035;
                    return (
                      <div
                        key={`depth-${topIndex + depth + 1}`}
                        style={{
                          position: "absolute",
                          inset: 0,
                          transform: `translateY(${yPx}px) scale(${sc})`,
                          transformOrigin: "center top",
                          zIndex: 10 - depth,
                        }}
                      >
                        <CardBackImg className="absolute inset-0 w-full h-full" />
                      </div>
                    );
                  })}

                  {/* Top card — flippable & slideable */}
                  <AnimatePresence onExitComplete={handleCardGone}>
                    {cardPhase !== "gone" && (
                      <motion.div
                        key={`top-${topIndex}`}
                        initial={{ scale: 1, opacity: 1 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ x: "135%", rotate: 18, opacity: 0, transition: { duration: 0.42, ease: [0.25, 0.46, 0.45, 0.94] } }}
                        transition={{ type: "spring", damping: 16, stiffness: 200 }}
                        style={{
                          position: "absolute", inset: 0, zIndex: 20,
                          perspective: "1000px",
                        }}
                      >
                        {/* 3D flip inner */}
                        <motion.div
                          animate={{ rotateY: cardPhase === "faceup" ? 180 : 0 }}
                          transition={{ duration: 0.5, ease: "easeInOut" }}
                          style={{ transformStyle: "preserve-3d", width: "100%", height: "100%", position: "relative" }}
                        >
                          {/* Back face */}
                          <div style={{ backfaceVisibility: "hidden", position: "absolute", inset: 0 }}>
                            <CardBackImg className="absolute inset-0 w-full h-full" />
                          </div>

                          {/* Front face */}
                          <div
                            className={`bg-black ${rarityGlow[topCard.rarity]}`}
                            style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)", position: "absolute", inset: 0 }}
                          >
                            {!imgFailed ? (
                              <>
                                <img
                                  src={imgSrc || `/cards/${topCard.id}.jpg`}
                                  alt=""
                                  aria-hidden
                                  className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-60"
                                />
                                <img
                                  src={imgSrc || `/cards/${topCard.id}.jpg`}
                                  alt={topCard.name}
                                  onError={() => {
                                    const customUrl = imageUrls.get(topCard.id);
                                    if (customUrl) { setImgFailed(true); return; }
                                    if (!imgSrc || imgSrc.endsWith(".jpg")) {
                                      setImgSrc(`/cards/${topCard.id}.png`);
                                    } else {
                                      setImgFailed(true);
                                    }
                                  }}
                                  className="absolute inset-0 w-full h-full object-contain"
                                />
                              </>
                            ) : (
                              <div className="absolute inset-0 flex flex-col items-center justify-between p-4">
                                <div className="w-full text-right text-white/60 text-xs font-bold">#{topCard.id}</div>
                                <div className="text-center text-white z-10">
                                  <div className="text-5xl mb-3">🧼</div>
                                  <h2 className="text-2xl font-black leading-tight">{topCard.name}</h2>
                                </div>
                                <div className="text-xs uppercase tracking-widest font-bold text-white/60">{topCard.rarity}</div>
                              </div>
                            )}
                            {topCard.rarity === "legendary" && (
                              <motion.div
                                animate={{ backgroundPosition: ["0% 0%", "100% 100%"] }}
                                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                                className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.4)_50%,transparent_75%)] bg-[length:250%_250%] mix-blend-overlay pointer-events-none"
                              />
                            )}
                          </div>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Hint */}
                <motion.p
                  key={cardPhase}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="text-white/60 text-xs font-semibold tracking-wide"
                >
                  {cardPhase === "facedown"
                    ? "Tap to flip"
                    : cardPhase === "faceup"
                    ? topIndex < cards.length - 1 ? "Tap to next card" : "Tap to finish"
                    : ""}
                </motion.p>
              </motion.div>
            )}

            {/* ── DONE ── */}
            {stage === "done" && (
              <motion.div
                key="done"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", damping: 14 }}
                className="flex flex-col items-center gap-6 text-center"
              >
                <div className="text-5xl">🎉</div>
                <div>
                  <h2 className="text-white font-black text-2xl mb-1">Pack opened!</h2>
                  <p className="text-white/50 text-sm">Added to your binder</p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleClose}
                  data-testid="button-close-pack"
                  className="px-8 py-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-black text-base shadow-lg"
                >
                  Back to binder
                </motion.button>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
};
