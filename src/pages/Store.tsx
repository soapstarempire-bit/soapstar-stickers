import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ImagePlus, Package, Clock, Coins, Gem, Box } from "lucide-react";
import { useCollectionContext } from "../contexts/CollectionContext";
import {
  STARTER_PACK_SIZE,
  REGULAR_PACK_SIZE,
  COMMON_PACK_SIZE,
  COMMON_PACK_COST,
  COMMON_PACK_DAILY_LIMIT,
  RARE_PACK_SIZE,
  RARE_PACK_COST,
  RARE_PACK_DAILY_LIMIT,
} from "../hooks/useCollection";
import { ScreenShell } from "../components/ScreenShell";
import { PackOpeningModal } from "../components/PackOpeningModal";
import { CardUploadModal } from "../components/CardUploadModal";
import starterCover from "@assets/Starter_Pack_1782828621449.PNG";
import dailyCover from "@assets/Daily_Free_Pack_1782828621448.PNG";
import commonCover from "@assets/Common_Pack_1782828621449.PNG";
import rareCover from "@assets/Rare_Pack_1782828621449.PNG";

function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

type OpenedType = "starter" | "free" | "common" | "rare";

export default function Store() {
  const {
    stashPack,
    drawPack,
    coins,
    starterClaimed,
    freePackReadyAt,
    claimStarter,
    claimFreePack,
    commonPacksToday,
    rarePacksToday,
    buyPack,
  } = useCollectionContext();
  const [isOpeningPack, setIsOpeningPack] = useState(false);
  const [packCards, setPackCards] = useState<number[]>([]);
  const [openedType, setOpenedType] = useState<OpenedType>("free");
  const [showUpload, setShowUpload] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  // Tick once a second so the countdown stays live.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const isStarter = !starterClaimed;
  const freeReady = freePackReadyAt === null || now >= freePackReadyAt;
  const freePackSize = isStarter ? STARTER_PACK_SIZE : REGULAR_PACK_SIZE;
  const canOpenFree = isStarter || freeReady;
  const msLeft = freePackReadyAt === null ? 0 : freePackReadyAt - now;
  const commonLimitReached = commonPacksToday >= COMMON_PACK_DAILY_LIMIT;
  const rareLimitReached = rarePacksToday >= RARE_PACK_DAILY_LIMIT;
  const canBuyCommon = coins >= COMMON_PACK_COST && !commonLimitReached;
  const canBuyRare = coins >= RARE_PACK_COST && !rareLimitReached;

  const handleOpenFree = () => {
    if (!canOpenFree) return;
    const type: OpenedType = isStarter ? "starter" : "free";
    setOpenedType(type);
    setPackCards(drawPack(freePackSize));
    setIsOpeningPack(true);
  };

  const handleBuyCommon = () => {
    const cards = buyPack("common");
    if (!cards) return;
    setOpenedType("common");
    setPackCards(cards);
    setIsOpeningPack(true);
  };

  const handleBuyRare = () => {
    const cards = buyPack("rare");
    if (!cards) return;
    setOpenedType("rare");
    setPackCards(cards);
    setIsOpeningPack(true);
  };

  const handleFinished = (ids: number[]) => {
    stashPack(ids);
    if (openedType === "starter") claimStarter();
    else if (openedType === "free") claimFreePack();
    // "common" and "rare" were already paid for on purchase.
  };

  return (
    <ScreenShell showBack>
      <div className="w-full max-w-md flex flex-col items-center">
        <div className="mb-3 flex items-center gap-3 text-xs font-bold tracking-[0.4em] text-amber-200/90 uppercase">
          <span className="h-px w-7 bg-gradient-to-r from-transparent to-amber-300/70" />
          Pack Store
          <span className="h-px w-7 bg-gradient-to-l from-transparent to-amber-300/70" />
        </div>

        {/* Coin balance */}
        <div
          data-testid="coin-balance"
          className="mb-6 flex items-center gap-2 px-4 py-2 rounded-full bg-amber-400/15 border border-amber-300/40 text-amber-200 font-black"
        >
          <Coins size={18} className="text-amber-300" />
          <span className="tabular-nums">{coins.toLocaleString()}</span>
          <span className="text-amber-200/70 text-xs font-bold tracking-widest uppercase">coins</span>
        </div>

        {/* Free / Starter pack */}
        <div className="w-full rounded-3xl p-[3px] bg-gradient-to-b from-amber-300/50 via-fuchsia-500/25 to-indigo-500/35 shadow-[0_0_50px_rgba(99,102,241,0.25)] mb-6">
          <div className="rounded-[1.35rem] bg-gradient-to-b from-slate-900/90 to-slate-950/90 backdrop-blur-xl p-8 flex flex-col items-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.07),transparent_60%)] pointer-events-none" />

            {isStarter && (
              <div className="mb-4 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/40 text-amber-200 text-[10px] font-black tracking-[0.25em] uppercase">
                One-time welcome
              </div>
            )}

            <motion.div
              animate={{ y: [0, -10, 0], rotate: [-3, 3, -3] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="relative mb-5 drop-shadow-[0_8px_24px_rgba(0,0,0,0.5)] select-none"
            >
              <motion.div
                animate={{ opacity: [0.35, 0.7, 0.35], scale: [1, 1.08, 1] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                className="absolute inset-0 rounded-2xl bg-indigo-500 blur-2xl -z-10"
              />
              <img
                src={isStarter ? starterCover : dailyCover}
                alt={isStarter ? "Starter Pack" : "Daily Free Pack"}
                draggable={false}
                className="w-52 pointer-events-none select-none"
              />
            </motion.div>

            <p className="text-sm text-slate-400 font-medium mb-6 text-center">
              {isStarter
                ? `${STARTER_PACK_SIZE} soap stars to kick off your collection!`
                : `${REGULAR_PACK_SIZE} random soap stars, free every 24 hours.`}
            </p>

            {canOpenFree ? (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleOpenFree}
                data-testid="button-buy-pack"
                className="px-8 py-4 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 font-black text-white text-xl shadow-[0_0_30px_rgba(99,102,241,0.5)] border-2 border-indigo-400 hover:from-indigo-400 hover:to-purple-500 transition-colors flex items-center gap-3 relative overflow-hidden"
              >
                <Package size={22} strokeWidth={2.6} />
                {isStarter ? "OPEN STARTER PACK" : "OPEN FREE PACK"}
                <div className="absolute inset-0 -translate-x-[150%] animate-[shimmer_3s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg]" />
              </motion.button>
            ) : (
              <div
                data-testid="free-pack-countdown"
                className="w-full flex flex-col items-center gap-2 px-6 py-4 rounded-2xl bg-slate-800/70 border-2 border-slate-700"
              >
                <div className="flex items-center gap-2 text-slate-400 text-xs font-bold tracking-widest uppercase">
                  <Clock size={14} />
                  Next free pack in
                </div>
                <div className="text-3xl font-black text-white tabular-nums tracking-wider">
                  {formatCountdown(msLeft)}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Common pack */}
        <div className="w-full rounded-3xl p-[3px] bg-gradient-to-b from-emerald-300/50 via-teal-500/25 to-emerald-700/40 shadow-[0_0_50px_rgba(16,185,129,0.2)] mb-6">
          <div className="rounded-[1.35rem] bg-gradient-to-b from-slate-900/90 to-slate-950/90 backdrop-blur-xl p-8 flex flex-col items-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(16,185,129,0.08),transparent_60%)] pointer-events-none" />

            <div className="mb-4 px-3 py-1 rounded-full bg-emerald-400/15 border border-emerald-300/40 text-emerald-200 text-[10px] font-black tracking-[0.25em] uppercase">
              Best value
            </div>

            <motion.div
              animate={{ y: [0, -10, 0], rotate: [-3, 3, -3] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="relative mb-5 drop-shadow-[0_8px_24px_rgba(0,0,0,0.5)] select-none"
            >
              <motion.div
                animate={{ opacity: [0.35, 0.7, 0.35], scale: [1, 1.08, 1] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                className="absolute inset-0 rounded-2xl bg-emerald-500 blur-2xl -z-10"
              />
              <img
                src={commonCover}
                alt="Common Pack"
                draggable={false}
                className="w-52 pointer-events-none select-none"
              />
            </motion.div>

            <p className="text-sm text-slate-400 font-medium mb-2 text-center">
              {COMMON_PACK_SIZE} common soap stars — a cheap way to fill your book.
            </p>
            <p className="text-xs text-emerald-300/80 font-bold mb-6 text-center">
              {Math.max(0, COMMON_PACK_DAILY_LIMIT - commonPacksToday)} of {COMMON_PACK_DAILY_LIMIT} left today
            </p>

            <motion.button
              whileHover={canBuyCommon ? { scale: 1.05 } : undefined}
              whileTap={canBuyCommon ? { scale: 0.95 } : undefined}
              onClick={handleBuyCommon}
              disabled={!canBuyCommon}
              data-testid="button-buy-common-pack"
              className={`px-8 py-4 rounded-2xl font-black text-xl border-2 flex items-center gap-3 relative overflow-hidden transition-colors ${
                canBuyCommon
                  ? "bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-900 border-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.5)] hover:from-emerald-300 hover:to-teal-400"
                  : "bg-slate-800/70 text-slate-500 border-slate-700 cursor-not-allowed"
              }`}
            >
              <Box size={22} strokeWidth={2.6} />
              {commonLimitReached ? "SOLD OUT TODAY" : `BUY · ${COMMON_PACK_COST}`}
              {!commonLimitReached && (
                <Coins size={18} className={canBuyCommon ? "text-slate-900" : "text-slate-500"} />
              )}
              {canBuyCommon && (
                <div className="absolute inset-0 -translate-x-[150%] animate-[shimmer_3s_infinite] bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[-20deg]" />
              )}
            </motion.button>

            {commonLimitReached ? (
              <p className="mt-3 text-xs text-slate-500 font-semibold text-center">
                Daily limit reached — come back tomorrow.
              </p>
            ) : !canBuyCommon ? (
              <p className="mt-3 text-xs text-slate-500 font-semibold text-center">
                Sell duplicate stickers in Duplicate Storage to earn coins.
              </p>
            ) : null}
          </div>
        </div>

        {/* Rare pack */}
        <div className="w-full rounded-3xl p-[3px] bg-gradient-to-b from-amber-300/60 via-yellow-500/30 to-amber-700/40 shadow-[0_0_50px_rgba(251,191,36,0.25)] mb-8">
          <div className="rounded-[1.35rem] bg-gradient-to-b from-slate-900/90 to-slate-950/90 backdrop-blur-xl p-8 flex flex-col items-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(251,191,36,0.08),transparent_60%)] pointer-events-none" />

            <div className="mb-4 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/40 text-amber-200 text-[10px] font-black tracking-[0.25em] uppercase">
              Boosted odds
            </div>

            <motion.div
              animate={{ y: [0, -10, 0], rotate: [3, -3, 3] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="relative mb-5 drop-shadow-[0_8px_24px_rgba(0,0,0,0.5)] select-none"
            >
              <motion.div
                animate={{ opacity: [0.35, 0.7, 0.35], scale: [1, 1.08, 1] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                className="absolute inset-0 rounded-2xl bg-amber-500 blur-2xl -z-10"
              />
              <img
                src={rareCover}
                alt="Rare Pack"
                draggable={false}
                className="w-52 pointer-events-none select-none"
              />
            </motion.div>

            <p className="text-sm text-slate-400 font-medium mb-2 text-center">
              {RARE_PACK_SIZE} soap stars with much higher rare &amp; legendary odds.
            </p>
            <p className="text-xs text-amber-300/80 font-bold mb-6 text-center">
              {Math.max(0, RARE_PACK_DAILY_LIMIT - rarePacksToday)} of {RARE_PACK_DAILY_LIMIT} left today
            </p>

            <motion.button
              whileHover={canBuyRare ? { scale: 1.05 } : undefined}
              whileTap={canBuyRare ? { scale: 0.95 } : undefined}
              onClick={handleBuyRare}
              disabled={!canBuyRare}
              data-testid="button-buy-rare-pack"
              className={`px-8 py-4 rounded-2xl font-black text-xl border-2 flex items-center gap-3 relative overflow-hidden transition-colors ${
                canBuyRare
                  ? "bg-gradient-to-br from-amber-400 to-orange-500 text-slate-900 border-amber-300 shadow-[0_0_30px_rgba(251,191,36,0.5)] hover:from-amber-300 hover:to-orange-400"
                  : "bg-slate-800/70 text-slate-500 border-slate-700 cursor-not-allowed"
              }`}
            >
              <Gem size={22} strokeWidth={2.6} />
              {rareLimitReached ? "SOLD OUT TODAY" : `BUY · ${RARE_PACK_COST}`}
              {!rareLimitReached && (
                <Coins size={18} className={canBuyRare ? "text-slate-900" : "text-slate-500"} />
              )}
              {canBuyRare && (
                <div className="absolute inset-0 -translate-x-[150%] animate-[shimmer_3s_infinite] bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[-20deg]" />
              )}
            </motion.button>

            {rareLimitReached ? (
              <p className="mt-3 text-xs text-slate-500 font-semibold text-center">
                Daily limit reached — come back tomorrow.
              </p>
            ) : !canBuyRare ? (
              <p className="mt-3 text-xs text-slate-500 font-semibold text-center">
                Sell duplicate stickers in Duplicate Storage to earn coins.
              </p>
            ) : null}
          </div>
        </div>

        {/* Upload own images */}
        <button
          onClick={() => setShowUpload(true)}
          data-testid="button-upload-images"
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-800/70 border-2 border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white text-sm font-bold transition-colors"
        >
          <ImagePlus size={18} />
          Upload card images
        </button>
      </div>

      <PackOpeningModal
        isOpen={isOpeningPack}
        cardIds={packCards}
        variant={openedType === "rare" ? "rare" : openedType === "common" ? "common" : "default"}
        onClose={() => setIsOpeningPack(false)}
        onFinished={handleFinished}
      />

      <CardUploadModal isOpen={showUpload} onClose={() => setShowUpload(false)} />
    </ScreenShell>
  );
}
