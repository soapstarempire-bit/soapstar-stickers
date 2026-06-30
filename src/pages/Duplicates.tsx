import React, { useState } from "react";
import { motion } from "framer-motion";
import { Copy, Coins } from "lucide-react";
import { CARDS, Card } from "../data/cards";
import { CardSlot } from "../components/CardSlot";
import { CardDetailModal } from "../components/CardDetailModal";
import { useCollectionContext } from "../contexts/CollectionContext";
import { COIN_VALUES } from "../hooks/useCollection";
import { ScreenShell } from "../components/ScreenShell";

export default function Duplicates() {
  const {
    duplicates,
    totalDuplicates,
    duplicatesValue,
    coins,
    sellDuplicate,
    sellAllDuplicates,
  } = useCollectionContext();
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);

  const entries = Object.entries(duplicates).sort(([a], [b]) => Number(a) - Number(b));

  return (
    <ScreenShell showBack>
      <div className="mb-4 flex items-center gap-3 text-xs font-bold tracking-[0.4em] text-amber-200/90 uppercase">
        <span className="h-px w-7 bg-gradient-to-r from-transparent to-amber-300/70" />
        Duplicate Storage
        <span className="h-px w-7 bg-gradient-to-l from-transparent to-amber-300/70" />
      </div>

      {/* Coin balance */}
      <div
        data-testid="coin-balance"
        className="mb-5 flex items-center gap-2 px-4 py-2 rounded-full bg-amber-400/15 border border-amber-300/40 text-amber-200 font-black"
      >
        <Coins size={18} className="text-amber-300" />
        <span className="tabular-nums">{coins.toLocaleString()}</span>
        <span className="text-amber-200/70 text-xs font-bold tracking-widest uppercase">coins</span>
      </div>

      <div className="w-full max-w-md relative rounded-3xl p-[3px] bg-gradient-to-b from-fuchsia-400/40 via-fuchsia-500/20 to-indigo-500/30 shadow-[0_0_40px_rgba(217,70,239,0.2)]">
        <div className="rounded-[1.35rem] bg-gradient-to-b from-slate-900/90 to-slate-950/90 backdrop-blur-xl p-5 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.06),transparent_60%)] pointer-events-none" />

          <div className="flex items-center justify-center gap-2 mb-5 text-slate-300 font-bold">
            <Copy size={16} className="text-fuchsia-300" />
            <span>Duplicate Stickers</span>
            {totalDuplicates > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-300 text-xs font-black">
                {totalDuplicates}
              </span>
            )}
          </div>

          {totalDuplicates === 0 ? (
            <div className="flex flex-col items-center text-center py-12 gap-3">
              <Copy size={40} className="text-slate-700" />
              <p className="text-slate-500 text-sm font-medium px-6">
                No duplicates yet — keep opening packs and your spares will pile up here.
              </p>
            </div>
          ) : (
            <>
              {/* Sell all */}
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={sellAllDuplicates}
                data-testid="button-sell-all"
                className="w-full mb-5 px-5 py-3 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-900 font-black flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(251,191,36,0.4)] border-2 border-amber-300 hover:from-amber-300 hover:to-orange-400 transition-colors"
              >
                <Coins size={18} />
                Sell all spares · +{duplicatesValue.toLocaleString()}
              </motion.button>

              <div className="grid grid-cols-3 gap-3">
                {entries.map(([idStr, count]) => {
                  const id = Number(idStr);
                  const card = CARDS.find((c) => c.id === id);
                  if (!card) return null;
                  return (
                    <div key={id} className="flex flex-col gap-1.5">
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSelectedCard(card)}
                        data-testid={`duplicate-card-${id}`}
                        className="relative cursor-pointer"
                      >
                        <CardSlot
                          card={card}
                          isUnlocked={true}
                          landscape={id <= 18}
                          onClick={() => setSelectedCard(card)}
                        />
                        <div className="absolute top-1 left-1 w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center shadow-lg z-10">
                          <span className="text-white text-[10px] font-black">×{count}</span>
                        </div>
                      </motion.div>
                      <button
                        onClick={() => sellDuplicate(id)}
                        data-testid={`button-sell-${id}`}
                        className="flex items-center justify-center gap-1 py-1 rounded-lg bg-amber-400/15 border border-amber-300/40 text-amber-200 text-[11px] font-black hover:bg-amber-400/25 transition-colors"
                      >
                        <Coins size={11} />
                        +{COIN_VALUES[card.rarity]}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      <CardDetailModal
        isOpen={!!selectedCard}
        card={selectedCard}
        landscape={selectedCard !== null && selectedCard.id <= 18}
        onClose={() => setSelectedCard(null)}
      />
    </ScreenShell>
  );
}
