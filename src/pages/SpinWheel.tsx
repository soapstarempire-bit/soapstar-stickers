import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Coins, Sparkles, Gift, Star, Package, type LucideIcon } from "lucide-react";
import { ScreenShell } from "../components/ScreenShell";
import { useCollectionContext } from "../contexts/CollectionContext";
import { CARDS } from "../data/cards";
import { COMMON_PACK_SIZE, RARE_PACK_SIZE } from "../hooks/useCollection";
import {
  SPIN_PRIZES,
  SPIN_COINS_SMALL,
  SPIN_COINS_MEDIUM,
  SPIN_COINS_LARGE,
  pickPrizeIndex,
  spinDayKey,
  type SpinPrizeId,
} from "../data/spinWheel";

// Icon shown on each wheel slice (no text on the wheel — the legend below carries
// the exact amounts).
const PRIZE_ICON: Record<SpinPrizeId, LucideIcon> = {
  coins10: Coins,
  coins20: Coins,
  coins30: Coins,
  commonPack: Package,
  rarePack: Gift,
  rareCard: Star,
};

interface SpinResult {
  day: string;
  prizeId: SpinPrizeId;
  cardId?: number;
  // Set when "Rare Card" was won but the player already owned every rare, so a
  // Rare Pack was awarded instead.
  consolation?: boolean;
  // "claiming" is written before the reward is granted (so a crash never lets the
  // day be spun twice); "done" once the reward has been applied. A per-spin nonce
  // lets a tab confirm it won the claim before paying out (cross-tab guard).
  status?: "claiming" | "done";
  nonce?: string;
}

const N = SPIN_PRIZES.length;
const SEG = 360 / N;

function storageKey(day: string) {
  return `soapSpin:${day}`;
}

function isPrizeId(v: unknown): v is SpinPrizeId {
  return SPIN_PRIZES.some((p) => p.id === v);
}

function loadResult(day: string): SpinResult | null {
  try {
    const raw = localStorage.getItem(storageKey(day));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SpinResult>;
    if (!parsed || parsed.day !== day || !isPrizeId(parsed.prizeId)) return null;
    const cardId =
      typeof parsed.cardId === "number" && Number.isFinite(parsed.cardId)
        ? parsed.cardId
        : undefined;
    const status = parsed.status === "claiming" ? "claiming" : "done";
    const nonce = typeof parsed.nonce === "string" ? parsed.nonce : undefined;
    return {
      day,
      prizeId: parsed.prizeId,
      cardId,
      consolation: !!parsed.consolation,
      status,
      nonce,
    };
  } catch {
    return null;
  }
}

// Rotation (deg) that brings the centre of segment `index` to the top pointer,
// before any extra full spins are added.
function restAngle(index: number): number {
  return -(index * SEG + SEG / 2);
}

// Build the conic-gradient describing the coloured slices.
function wheelGradient(): string {
  const stops = SPIN_PRIZES.map((p, i) => `${p.color} ${i * SEG}deg ${(i + 1) * SEG}deg`);
  return `conic-gradient(from 0deg, ${stops.join(", ")})`;
}

export default function SpinWheel() {
  const { coins, addCoins, stashPack, drawPack, collection, pending } =
    useCollectionContext();

  const day = useMemo(() => spinDayKey(), []);

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<SpinResult | null>(null);
  const pendingResult = useRef<SpinResult | null>(null);
  const startedRef = useRef(false);

  // Snap the wheel to a saved result's segment (no animation) and reveal it.
  const hydrate = useCallback((saved: SpinResult) => {
    const idx = SPIN_PRIZES.findIndex((p) => p.id === saved.prizeId);
    setRotation(restAngle(idx < 0 ? 0 : idx));
    setResult(saved);
    startedRef.current = true;
  }, []);

  // Hydrate today's result (already spun) without animating.
  useEffect(() => {
    const saved = loadResult(day);
    if (saved) hydrate(saved);
  }, [day, hydrate]);

  // Grant the prize immediately (at spin start) so a refresh mid-animation never
  // loses the reward. Returns the persisted result.
  const grant = useCallback(
    (prizeId: SpinPrizeId): SpinResult => {
      switch (prizeId) {
        case "coins10":
          addCoins(SPIN_COINS_SMALL);
          return { day, prizeId };
        case "coins25":
          addCoins(SPIN_COINS_LARGE);
          return { day, prizeId };
        case "commonPack":
          stashPack(drawPack(COMMON_PACK_SIZE, "common"));
          return { day, prizeId };
        case "rarePack":
          stashPack(drawPack(RARE_PACK_SIZE, "boosted"));
          return { day, prizeId };
        case "rareCard": {
          const owned = new Set<number>([...collection, ...pending]);
          const missing = CARDS.filter((c) => c.rarity === "rare" && !owned.has(c.id));
          if (missing.length === 0) {
            // Already own every rare — hand out a Rare Pack instead.
            stashPack(drawPack(RARE_PACK_SIZE, "boosted"));
            return { day, prizeId, consolation: true };
          }
          const card = missing[Math.floor(Math.random() * missing.length)];
          stashPack([card.id]);
          return { day, prizeId, cardId: card.id };
        }
      }
    },
    [addCoins, stashPack, drawPack, collection, pending, day],
  );

  const spin = useCallback(() => {
    if (spinning || result || startedRef.current) return;
    startedRef.current = true;

    // Someone (this or another tab) already spun today — just show it.
    const existing = loadResult(day);
    if (existing) {
      hydrate(existing);
      return;
    }

    const idx = pickPrizeIndex();
    const prizeId = SPIN_PRIZES[idx].id;
    const nonce = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    // Claim the day BEFORE granting: persist the chosen prize with a nonce so a
    // crash can't re-open the spin, then confirm our claim wasn't overwritten by
    // another tab before we pay out.
    localStorage.setItem(
      storageKey(day),
      JSON.stringify({ day, prizeId, status: "claiming", nonce } satisfies SpinResult),
    );
    const claimed = loadResult(day);
    if (!claimed || claimed.nonce !== nonce) {
      // Another tab won the claim — abort without granting and show its result.
      if (claimed) hydrate(claimed);
      return;
    }

    const outcome = grant(prizeId);
    localStorage.setItem(
      storageKey(day),
      JSON.stringify({ ...outcome, status: "done", nonce } satisfies SpinResult),
    );
    pendingResult.current = outcome;

    const jitter = (Math.random() * 2 - 1) * (SEG / 2 - 10);
    const target = 360 * 6 + restAngle(idx) + jitter;
    setSpinning(true);
    setRotation(target);
  }, [spinning, result, day, grant, hydrate]);

  const onComplete = useCallback(() => {
    if (pendingResult.current) {
      setResult(pendingResult.current);
      pendingResult.current = null;
    }
    setSpinning(false);
  }, []);

  const wonCard =
    result?.cardId != null ? CARDS.find((c) => c.id === result.cardId) : undefined;

  const resultText = (() => {
    if (!result) return null;
    switch (result.prizeId) {
      case "coins10":
        return `You won ${SPIN_COINS_SMALL} coins!`;
      case "coins25":
        return `You won ${SPIN_COINS_LARGE} coins!`;
      case "commonPack":
        return "You won a free Common Pack! Open it from your packs.";
      case "rarePack":
        return "You won a free Rare Pack! Open it from your packs.";
      case "rareCard":
        if (result.consolation)
          return "You already own every rare — here's a free Rare Pack instead!";
        return wonCard
          ? `You won a free Rare card: ${wonCard.name}!`
          : "You won a free Rare card!";
    }
  })();

  const alreadySpun = !!result && !spinning;

  return (
    <ScreenShell showBack>
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-5">
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center justify-center gap-2">
            <Gift className="text-amber-300" size={24} /> Daily Spin
          </h1>
          <p className="text-sm text-slate-400 font-medium mt-1">
            One free spin every day. Win coins, packs, or a rare sticker.
          </p>
          <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1.5 rounded-full bg-slate-800/70 border border-slate-700">
            <Coins size={14} className="text-amber-300" />
            <span className="text-sm font-black text-white tabular-nums">{coins}</span>
            <span className="text-xs text-slate-400 font-medium">coins</span>
          </div>
        </div>

        {/* Wheel */}
        <div className="relative mx-auto w-72 h-72 sm:w-80 sm:h-80 mb-6">
          {/* Pointer */}
          <div className="absolute left-1/2 -translate-x-1/2 -top-1 z-20">
            <div className="w-0 h-0 border-l-[14px] border-r-[14px] border-t-[22px] border-l-transparent border-r-transparent border-t-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]" />
          </div>

          <motion.div
            className="absolute inset-0 rounded-full border-4 border-white/15 shadow-[0_0_40px_rgba(168,85,247,0.35)]"
            style={{ background: wheelGradient() }}
            animate={{ rotate: rotation }}
            transition={
              spinning
                ? { duration: 4.4, ease: [0.16, 1, 0.3, 1] }
                : { duration: 0 }
            }
            onAnimationComplete={onComplete}
          >
            {SPIN_PRIZES.map((p, i) => {
              const mid = i * SEG + SEG / 2;
              return (
                <div
                  key={p.id}
                  className="absolute left-1/2 top-1/2 origin-top"
                  style={{ transform: `rotate(${mid}deg) translateY(8px)` }}
                >
                  <div
                    className="-translate-x-1/2 text-center text-[11px] font-black leading-tight whitespace-pre uppercase tracking-tight"
                    style={{ color: p.textColor }}
                  >
                    {p.short}
                  </div>
                </div>
              );
            })}
          </motion.div>

          {/* Hub */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 grid place-items-center w-14 h-14 rounded-full bg-slate-900 border-4 border-white/20 shadow-lg">
            <Star className="text-amber-300" size={22} fill="currentColor" />
          </div>
        </div>

        {/* Action / result */}
        {result ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 text-center"
            data-testid="spin-result"
          >
            <p className="text-base font-black text-white flex items-center justify-center gap-2">
              <Sparkles size={18} className="text-amber-300" />
              {resultText}
            </p>
            <p className="text-xs text-slate-400 font-medium mt-2">
              Come back tomorrow for another spin.
            </p>
          </motion.div>
        ) : (
          <motion.button
            whileTap={spinning ? undefined : { scale: 0.96 }}
            onClick={spin}
            disabled={spinning}
            data-testid="button-spin"
            className={`w-full py-4 rounded-2xl font-black text-base uppercase tracking-wider transition-colors ${
              spinning
                ? "bg-slate-800 text-slate-500 cursor-wait"
                : "bg-gradient-to-r from-amber-400 to-fuchsia-500 text-slate-900 shadow-[0_0_30px_rgba(217,70,239,0.35)]"
            }`}
          >
            {spinning ? "Spinning…" : "Spin the wheel"}
          </motion.button>
        )}

        {/* Legend */}
        <div className="grid grid-cols-2 gap-2 mt-6">
          {SPIN_PRIZES.map((p) => (
            <div key={p.id} className="flex items-center gap-2 text-xs text-slate-300 font-medium">
              <span className="w-3 h-3 rounded-sm" style={{ background: p.color }} />
              {p.label}
            </div>
          ))}
        </div>
      </div>
    </ScreenShell>
  );
}
