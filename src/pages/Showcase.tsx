import React from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Star, Sparkles, Package } from "lucide-react";
import { CARDS } from "../data/cards";
import { useCollectionContext } from "../contexts/CollectionContext";
import { MAX_FAVORITES } from "../hooks/useCollection";
import { CardSlot } from "../components/CardSlot";
import { ScreenShell } from "../components/ScreenShell";
import { useToast } from "../hooks/use-toast";

export default function Showcase() {
  const { collection, favorites, toggleFavorite } = useCollectionContext();
  const { toast } = useToast();

  const ownedCards = React.useMemo(
    () => CARDS.filter((c) => collection.includes(c.id)),
    [collection],
  );

  // Showcase cards in the exact order the player picked them.
  const showcaseCards = favorites
    .map((id) => CARDS.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const handlePick = (id: number) => {
    const isFav = favorites.includes(id);
    const ok = toggleFavorite(id);
    if (!ok && !isFav) {
      toast({
        title: "Showcase is full",
        description: `You can only feature ${MAX_FAVORITES} stickers. Remove one first.`,
      });
    }
  };

  return (
    <ScreenShell showBack>
      <div className="mb-4 flex items-center gap-3 text-xs font-bold tracking-[0.4em] text-rose-200/90 uppercase">
        <span className="h-px w-7 bg-gradient-to-r from-transparent to-rose-300/70" />
        Showcase
        <span className="h-px w-7 bg-gradient-to-l from-transparent to-rose-300/70" />
      </div>

      {/* Featured stage */}
      <div className="w-full max-w-md relative rounded-3xl p-[3px] bg-gradient-to-b from-rose-300/50 via-pink-500/20 to-rose-600/30 shadow-[0_0_40px_rgba(244,63,94,0.25)]">
        <div className="rounded-[1.35rem] bg-gradient-to-b from-slate-900/90 to-slate-950/90 backdrop-blur-xl p-5 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.07),transparent_60%)] pointer-events-none" />

          <div className="flex items-center justify-center gap-2 mb-1 text-slate-200 font-bold">
            <Sparkles size={16} className="text-rose-300" />
            <span>My Top Five</span>
          </div>
          <p className="text-center text-xs text-slate-400 mb-5 font-medium">
            {favorites.length} / {MAX_FAVORITES} chosen
          </p>

          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: MAX_FAVORITES }).map((_, i) => {
              const card = showcaseCards[i];
              if (!card) {
                return (
                  <div
                    key={`empty-${i}`}
                    data-testid={`showcase-empty-${i}`}
                    className="aspect-[3/4] flex flex-col items-center justify-center gap-1 bg-slate-900/60 border border-dashed border-rose-300/25 shadow-[inset_0_2px_10px_rgba(0,0,0,0.6)]"
                  >
                    <Star size={16} className="text-rose-300/30" />
                    <span className="text-[7px] uppercase tracking-[0.15em] font-bold text-white/20">
                      Empty
                    </span>
                  </div>
                );
              }
              return (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.04 * i, type: "spring", damping: 16, stiffness: 200 }}
                  data-testid={`showcase-featured-${card.id}`}
                  className="relative group"
                  title="Tap to remove"
                >
                  <CardSlot card={card} isUnlocked onClick={() => toggleFavorite(card.id)} />
                  <span className="absolute -top-1.5 -right-1.5 z-20 grid place-items-center w-5 h-5 rounded-full bg-rose-500 text-white shadow-[0_0_10px_rgba(244,63,94,0.7)] pointer-events-none">
                    <Star size={11} fill="currentColor" />
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Picker */}
      <div className="w-full max-w-md mt-8">
        <h2 className="text-sm font-black text-slate-200 uppercase tracking-wider mb-1 px-1">
          Your Stickers
        </h2>
        <p className="text-xs text-slate-400 font-medium mb-4 px-1">
          Tap a sticker to add or remove it from your showcase.
        </p>

        {ownedCards.length === 0 ? (
          <div className="flex flex-col items-center text-center py-14 gap-3">
            <Package size={36} className="text-slate-500" />
            <p className="text-slate-300 font-bold">No stickers yet</p>
            <p className="text-slate-500 text-sm font-medium max-w-[15rem]">
              Open some packs to start collecting, then come back to build your showcase.
            </p>
            <Link href="/store">
              <button
                data-testid="button-showcase-store"
                className="mt-1 px-4 py-2 rounded-full bg-gradient-to-r from-rose-400 to-pink-600 text-white text-xs font-black uppercase tracking-wider shadow-[0_0_16px_rgba(244,63,94,0.5)]"
              >
                Open Packs
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5">
            {ownedCards.map((card) => {
              const selected = favorites.includes(card.id);
              const full = favorites.length >= MAX_FAVORITES;
              const dim = full && !selected;
              return (
                <div key={card.id} className="relative">
                  <div
                    className={`relative transition-all ${
                      selected ? "ring-2 ring-rose-400 shadow-[0_0_14px_rgba(244,63,94,0.55)]" : ""
                    } ${dim ? "opacity-45" : ""}`}
                  >
                    <CardSlot
                      card={card}
                      isUnlocked
                      onClick={() => handlePick(card.id)}
                    />
                  </div>
                  <button
                    onClick={() => handlePick(card.id)}
                    aria-label={selected ? "Remove from showcase" : "Add to showcase"}
                    data-testid={`showcase-toggle-${card.id}`}
                    className={`absolute -top-1.5 -right-1.5 z-20 grid place-items-center w-6 h-6 rounded-full shadow-lg transition-colors ${
                      selected
                        ? "bg-rose-500 text-white shadow-[0_0_10px_rgba(244,63,94,0.7)]"
                        : "bg-slate-800/90 text-slate-300 border border-slate-600"
                    }`}
                  >
                    <Star size={13} fill={selected ? "currentColor" : "none"} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </ScreenShell>
  );
}
