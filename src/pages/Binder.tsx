import React, { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { CARDS, TOTAL_CARDS, Card, getPageTheme } from "../data/cards";
import { CardSlot } from "../components/CardSlot";
import { CardDetailModal } from "../components/CardDetailModal";
import { useCollectionContext } from "../contexts/CollectionContext";
import { useCardImages } from "../contexts/CardImagesContext";
import { ScreenShell } from "../components/ScreenShell";

const CARDS_PER_PAGE = 9;
const TOTAL_PAGES = Math.ceil(TOTAL_CARDS / CARDS_PER_PAGE);

export default function Binder() {
  const { collection, pending, stickIn, stickInMany, resetCollection } = useCollectionContext();
  const { imageUrls } = useCardImages();
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const pageOf = (id: number) => Math.floor((id - 1) / CARDS_PER_PAGE) + 1;

  const hasPendingBefore = useMemo(
    () => pending.some((id) => pageOf(id) < currentPage),
    [pending, currentPage]
  );
  const hasPendingAfter = useMemo(
    () => pending.some((id) => pageOf(id) > currentPage),
    [pending, currentPage]
  );
  const pendingOnPage = useMemo(
    () => pending.filter((id) => pageOf(id) === currentPage),
    [pending, currentPage]
  );

  // Warm the browser cache for every showable image so page flips are instant.
  const preloadedRef = useRef<Set<number>>(new Set());
  useEffect(() => {
    const ids = Array.from(new Set([...collection, ...pending]));
    for (const id of ids) {
      if (preloadedRef.current.has(id)) continue;
      preloadedRef.current.add(id);
      const custom = imageUrls.get(id);
      if (custom) {
        const img = new Image();
        img.src = custom;
        continue;
      }
      const img = new Image();
      img.src = `/cards/${id}.jpg`;
      img.onerror = () => {
        const png = new Image();
        png.src = `/cards/${id}.png`;
      };
    }
  }, [collection, pending, imageUrls]);

  const handleNextPage = () => setCurrentPage((p) => Math.min(TOTAL_PAGES, p + 1));
  const handlePrevPage = () => setCurrentPage((p) => Math.max(1, p - 1));

  const visibleCards = useMemo(() => {
    const start = (currentPage - 1) * CARDS_PER_PAGE;
    return Array.from({ length: CARDS_PER_PAGE }).map((_, i) => {
      const globalIndex = start + i;
      return globalIndex < TOTAL_CARDS ? CARDS[globalIndex] : null;
    });
  }, [currentPage]);

  return (
    <ScreenShell showBack>
      <div className="mb-4 flex items-center gap-3 text-xs font-bold tracking-[0.4em] text-amber-200/90 uppercase">
        <span className="h-px w-7 bg-gradient-to-r from-transparent to-amber-300/70" />
        Sticker Book
        <span className="h-px w-7 bg-gradient-to-l from-transparent to-amber-300/70" />
      </div>

      {/* Binder UI */}
      <div className="w-full max-w-md relative rounded-3xl p-[3px] bg-gradient-to-b from-amber-300/50 via-fuchsia-500/25 to-indigo-500/35 shadow-[0_0_50px_rgba(99,102,241,0.25)]">
        <div className="rounded-[1.35rem] bg-gradient-to-b from-slate-900/90 to-slate-950/90 backdrop-blur-xl p-4 sm:p-6 relative overflow-hidden">
          {/* paper sheen */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.07),transparent_60%)] pointer-events-none" />

          {/* Page label */}
          <div className="mb-4 flex items-center justify-center gap-2 text-amber-200/80 text-[10px] font-black tracking-[0.3em] uppercase">
            <span className="h-px w-6 bg-gradient-to-r from-transparent to-amber-300/50" />
            {getPageTheme(currentPage)}
            <span className="h-px w-6 bg-gradient-to-l from-transparent to-amber-300/50" />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-3 gap-3 sm:gap-4 mb-6"
            >
              {visibleCards.map((card, index) => {
                const isLandscape = currentPage <= 2;
                if (!card) return <div key={`empty-${index}`} className={isLandscape ? "aspect-[3/2]" : "aspect-[3/4]"} />;
                const isUnlocked = collection.includes(card.id);
                const isPending = pending.includes(card.id);
                return (
                  <CardSlot
                    key={card.id}
                    card={card}
                    isUnlocked={isUnlocked}
                    isPending={isPending}
                    landscape={isLandscape}
                    onStickIn={() => stickIn(card.id)}
                    onClick={() => {
                      if (isUnlocked) setSelectedCard(card);
                    }}
                  />
                );
              })}
            </motion.div>
          </AnimatePresence>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t-2 border-slate-700/50 pt-4 px-2">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              data-testid="button-prev-page"
              className="relative p-2 rounded-full bg-slate-800 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors"
            >
              <ChevronLeft size={24} />
              {hasPendingBefore && (
                <motion.span
                  animate={{ scale: [1, 1.25, 1] }}
                  transition={{ repeat: Infinity, duration: 1.3 }}
                  className="absolute -top-0.5 -left-0.5 w-3 h-3 rounded-full bg-amber-400 border border-slate-900 shadow-[0_0_8px_rgba(251,191,36,0.9)]"
                />
              )}
            </button>

            <div className="flex flex-col items-center font-bold tracking-widest text-sm text-slate-400">
              <span>PAGE {currentPage} / {TOTAL_PAGES}</span>
              {pendingOnPage.length > 0 && (
                <button
                  onClick={() => stickInMany(pendingOnPage)}
                  data-testid="button-stick-all"
                  className="mt-1 px-3 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-[0_0_12px_rgba(251,191,36,0.6)] hover:bg-amber-300 transition-colors animate-pulse"
                >
                  Stick in {pendingOnPage.length} new
                </button>
              )}
            </div>

            <button
              onClick={handleNextPage}
              disabled={currentPage === TOTAL_PAGES}
              data-testid="button-next-page"
              className="relative p-2 rounded-full bg-slate-800 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors"
            >
              <ChevronRight size={24} />
              {hasPendingAfter && (
                <motion.span
                  animate={{ scale: [1, 1.25, 1] }}
                  transition={{ repeat: Infinity, duration: 1.3 }}
                  className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-amber-400 border border-slate-900 shadow-[0_0_8px_rgba(251,191,36,0.9)]"
                />
              )}
            </button>
          </div>
        </div>
      </div>

      <CardDetailModal
        isOpen={!!selectedCard}
        card={selectedCard}
        landscape={selectedCard !== null && selectedCard.id <= 18}
        onClose={() => setSelectedCard(null)}
      />

      {/* Reset Collection */}
      <div className="w-full max-w-md mt-4">
        <AnimatePresence mode="wait">
          {!confirmReset ? (
            <motion.button
              key="reset-btn"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmReset(true)}
              className="w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl text-slate-600 hover:text-red-400 text-xs font-semibold tracking-wide transition-colors"
            >
              <RotateCcw size={13} />
              Reset Collection
            </motion.button>
          ) : (
            <motion.div
              key="reset-confirm"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="flex flex-col items-center gap-3 px-5 py-4 rounded-2xl bg-red-950/40 border-2 border-red-800/50"
            >
              <p className="text-red-300 text-sm font-semibold text-center">
                This will wipe your entire collection and duplicates. Are you sure?
              </p>
              <div className="flex gap-3 w-full">
                <button
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 py-2 rounded-xl bg-slate-700/60 text-slate-300 text-sm font-bold hover:bg-slate-600/60 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    resetCollection();
                    setConfirmReset(false);
                    setCurrentPage(1);
                  }}
                  className="flex-1 py-2 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-500 transition-colors"
                >
                  Yes, reset
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ScreenShell>
  );
}
