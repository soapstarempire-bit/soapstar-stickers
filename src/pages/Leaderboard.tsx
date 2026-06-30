import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Star, Loader2, AlertCircle, Medal, Sparkles, X } from "lucide-react";
import {
  useGetLeaderboard,
  useSubmitScore,
  type LeaderboardEntry,
} from "@workspace/api-client-react";
import { CARDS, TOTAL_CARDS, type Card } from "../data/cards";
import { useCollectionContext } from "../contexts/CollectionContext";
import { ScreenShell } from "../components/ScreenShell";
import { CardSlot } from "../components/CardSlot";
import { CardDetailView } from "../components/CardDetailModal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../components/ui/dialog";

const MAX_FEATURED = 5;

const rankAccent = (rank: number) => {
  if (rank === 1) return "from-yellow-300 to-amber-500 text-slate-900";
  if (rank === 2) return "from-slate-200 to-slate-400 text-slate-900";
  if (rank === 3) return "from-amber-600 to-amber-800 text-white";
  return "from-slate-700 to-slate-800 text-slate-300";
};

export default function Leaderboard() {
  const { collection, coins, username, favorites } = useCollectionContext();
  const collected = collection.length;

  const submitScore = useSubmitScore();
  const submitMutate = submitScore.mutate;
  const { data, isLoading, isError, refetch } = useGetLeaderboard();

  const [selected, setSelected] = useState<LeaderboardEntry | null>(null);
  const [detailCard, setDetailCard] = useState<Card | null>(null);

  // Submit the player's current score once on mount (only when they have a
  // username), then refresh the rankings so their row reflects the latest stats.
  const submittedRef = useRef(false);
  useEffect(() => {
    if (!username || submittedRef.current) return;
    submittedRef.current = true;
    submitMutate(
      { data: { username, collected, coins, favorites } },
      { onSuccess: () => refetch() },
    );
  }, [username, collected, coins, favorites, submitMutate, refetch]);

  const entries: LeaderboardEntry[] = data?.entries ?? [];

  const showcaseCards = (selected?.favorites ?? [])
    .map((id) => CARDS.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <ScreenShell showBack>
      <div className="mb-4 flex items-center gap-3 text-xs font-bold tracking-[0.4em] text-amber-200/90 uppercase">
        <span className="h-px w-7 bg-gradient-to-r from-transparent to-amber-300/70" />
        Leaderboard
        <span className="h-px w-7 bg-gradient-to-l from-transparent to-amber-300/70" />
      </div>

      <div className="w-full max-w-md relative rounded-3xl p-[3px] bg-gradient-to-b from-amber-300/50 via-yellow-500/20 to-amber-600/30 shadow-[0_0_40px_rgba(250,204,21,0.25)]">
        <div className="rounded-[1.35rem] bg-gradient-to-b from-slate-900/90 to-slate-950/90 backdrop-blur-xl p-5 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.06),transparent_60%)] pointer-events-none" />

          <div className="flex items-center justify-center gap-2 mb-5 text-slate-300 font-bold">
            <Trophy size={16} className="text-amber-300" />
            <span>Global Rankings</span>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center text-center py-14 gap-3">
              <Loader2 size={32} className="text-amber-300 animate-spin" />
              <p className="text-slate-400 text-sm font-medium">Loading rankings…</p>
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center text-center py-12 gap-3">
              <AlertCircle size={36} className="text-rose-400" />
              <p className="text-slate-300 font-bold">Couldn't load the leaderboard</p>
              <button
                onClick={() => refetch()}
                data-testid="button-retry-leaderboard"
                className="mt-1 px-4 py-2 rounded-full bg-slate-800 border border-slate-600 text-slate-200 text-xs font-bold uppercase tracking-wider hover:border-slate-400 transition-colors"
              >
                Try again
              </button>
            </div>
          ) : entries.length === 0 ? (
            <div className="flex flex-col items-center text-center py-12 gap-3">
              <Trophy size={40} className="text-slate-700" />
              <p className="text-slate-400 text-sm font-medium px-6">
                No rankings yet — be the first to fill your sticker book!
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-2" data-testid="leaderboard-list">
              {entries.map((entry, i) => {
                const rank = i + 1;
                const isYou = username != null && entry.username === username;
                const favCount = entry.favorites?.length ?? 0;
                const hasShowcase = favCount > 0;
                return (
                  <motion.li
                    key={entry.username}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.03, 0.4) }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelected(entry)}
                      data-testid={`leaderboard-row-${rank}`}
                      aria-label={`View ${entry.username}'s showcase`}
                      className={`w-full flex items-center gap-3 rounded-2xl px-3 py-3 border text-left transition-colors hover:border-amber-300/40 ${
                        isYou
                          ? "bg-amber-400/10 border-amber-300/50 shadow-[0_0_20px_rgba(250,204,21,0.2)]"
                          : "bg-slate-900/60 border-white/5 hover:bg-slate-900/90"
                      }`}
                    >
                      <span
                        className={`shrink-0 grid place-items-center w-9 h-9 rounded-lg font-black text-sm bg-gradient-to-br ${rankAccent(
                          rank,
                        )}`}
                      >
                        {rank <= 3 ? <Medal size={18} strokeWidth={2.6} /> : rank}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="font-black text-white truncate flex items-center gap-1.5">
                          {entry.username}
                          {isYou && (
                            <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black uppercase tracking-wider">
                              You
                            </span>
                          )}
                        </span>
                        <span className="text-xs text-slate-400 font-bold tabular-nums flex items-center gap-1.5">
                          {entry.collected} / {TOTAL_CARDS} stickers
                          {hasShowcase && (
                            <span className="inline-flex items-center gap-0.5 text-rose-300/80">
                              <Star size={10} fill="currentColor" />
                              {favCount}
                            </span>
                          )}
                        </span>
                      </span>
                      <span className="shrink-0 text-amber-200 font-black text-base tabular-nums">
                        {entry.completion}%
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          )}

          {!username && (
            <div className="mt-5 flex items-center gap-2 justify-center text-xs text-slate-500 font-medium border-t border-white/10 pt-4">
              <Star size={14} className="text-slate-600" />
              Set a username to join the leaderboard.
            </div>
          )}
        </div>
      </div>

      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (open) return;
          setSelected(null);
          setDetailCard(null);
        }}
      >
        <DialogContent
          className="border-rose-300/30 bg-gradient-to-b from-slate-900 to-slate-950 max-w-sm"
          onEscapeKeyDown={(e) => {
            // While a showcase sticker is enlarged, Escape should only dismiss the
            // enlarged sticker overlay and keep the profile/showcase open.
            if (detailCard) {
              e.preventDefault();
              setDetailCard(null);
            }
          }}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-white">
              <Sparkles size={18} className="text-rose-300" />
              <span className="truncate" data-testid="profile-username">
                {selected?.username}
              </span>
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              {selected?.collected} / {TOTAL_CARDS} stickers · {selected?.completion}% complete
            </DialogDescription>
          </DialogHeader>

          <div className="mt-1">
            <p className="mb-3 flex items-center gap-1.5 text-xs font-black uppercase tracking-[0.2em] text-rose-200/80">
              <Star size={12} fill="currentColor" /> Sticker Showcase
            </p>
            {showcaseCards.length === 0 ? (
              <div className="flex flex-col items-center text-center py-8 gap-2">
                <Star size={28} className="text-slate-700" />
                <p className="text-slate-400 text-sm font-medium">
                  This player hasn't picked any showcase stickers yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-2" data-testid="profile-showcase">
                {Array.from({ length: MAX_FEATURED }).map((_, i) => {
                  const card = showcaseCards[i];
                  if (!card) {
                    return (
                      <div
                        key={`empty-${i}`}
                        className="aspect-[3/4] flex items-center justify-center bg-slate-900/60 border border-dashed border-rose-300/20"
                      >
                        <Star size={14} className="text-rose-300/25" />
                      </div>
                    );
                  }
                  return (
                    <div key={card.id} className="relative" data-testid={`profile-card-${card.id}`}>
                      <CardSlot card={card} isUnlocked onClick={() => setDetailCard(card)} />
                      <span className="absolute -top-1.5 -right-1.5 z-20 grid place-items-center w-5 h-5 rounded-full bg-rose-500 text-white shadow-[0_0_10px_rgba(244,63,94,0.7)] pointer-events-none">
                        <Star size={11} fill="currentColor" />
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {detailCard && (
            <div
              className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4"
              onClick={() => setDetailCard(null)}
              data-testid="profile-card-detail"
            >
              <button
                type="button"
                onClick={() => setDetailCard(null)}
                className="absolute top-4 right-4 grid place-items-center w-7 h-7 rounded-full bg-white/10 text-white hover:bg-white/20 transition"
                aria-label="Close"
                data-testid="button-close-card-detail"
              >
                <X size={14} />
              </button>
              <div onClick={(e) => e.stopPropagation()}>
                <CardDetailView card={detailCard} landscape={detailCard.id <= 18} />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </ScreenShell>
  );
}
