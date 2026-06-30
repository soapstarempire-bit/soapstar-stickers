import React from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Package, BookOpen, Copy, Trophy, Star, Gamepad2, Trash2, Lock, ChevronRight, MessageSquarePlus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useDeleteScore, getGetLeaderboardQueryKey } from "@workspace/api-client-react";
import { TOTAL_CARDS } from "../data/cards";
import { useCollectionContext } from "../contexts/CollectionContext";
import { ScreenShell } from "../components/ScreenShell";
import { useToast } from "../hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function Home() {
  const { collection, pending, totalDuplicates, favorites } = useCollectionContext();
  const progressPercentage = (collection.length / TOTAL_CARDS) * 100;

  const tiles = [
    {
      href: "/binder",
      testid: "nav-binder",
      icon: BookOpen,
      title: "Sticker Book",
      subtitle: `${collection.length} / ${TOTAL_CARDS}`,
      badge: pending.length > 0 ? `${pending.length} new` : undefined,
      accent: "from-amber-400 to-orange-500",
      glow: "shadow-[0_0_30px_rgba(251,191,36,0.3)]",
      locked: false,
    },
    {
      href: "/store",
      testid: "nav-store",
      icon: Package,
      title: "Pack Store",
      subtitle: "Open or Buy Packs",
      badge: undefined as string | undefined,
      accent: "from-indigo-500 to-purple-600",
      glow: "shadow-[0_0_30px_rgba(99,102,241,0.35)]",
      locked: false,
    },
    {
      href: "/duplicates",
      testid: "nav-duplicates",
      icon: Copy,
      title: "Duplicate Storage",
      subtitle: "Duplicate Stickers you've packed",
      badge: totalDuplicates > 0 ? `${totalDuplicates}` : undefined,
      accent: "from-fuchsia-500 to-pink-600",
      glow: "shadow-[0_0_30px_rgba(217,70,239,0.3)]",
      locked: false,
    },
    {
      href: "/leaderboard",
      testid: "nav-leaderboard",
      icon: Trophy,
      title: "Leaderboard",
      subtitle: "See how you rank",
      badge: undefined as string | undefined,
      accent: "from-yellow-400 to-amber-600",
      glow: "shadow-[0_0_30px_rgba(250,204,21,0.35)]",
      locked: false,
    },
    {
      href: "/showcase",
      testid: "nav-showcase",
      icon: Star,
      title: "Sticker Showcase",
      subtitle: "Show off your 5 favourites",
      badge: favorites.length > 0 ? `${favorites.length}/5` : undefined,
      accent: "from-rose-400 to-pink-600",
      glow: "shadow-[0_0_30px_rgba(244,63,94,0.35)]",
      locked: false,
    },
    {
      href: "/mini-games",
      testid: "nav-mini-games",
      icon: Gamepad2,
      title: "Mini Games",
      subtitle: "Play to earn coins",
      badge: "New" as string | undefined,
      accent: "from-cyan-400 to-blue-600",
      glow: "shadow-[0_0_30px_rgba(34,211,238,0.3)]",
      locked: false,
    },
    {
      href: "/wishlist",
      testid: "nav-wishlist",
      icon: MessageSquarePlus,
      title: "Wishlist",
      subtitle: "Request new stickers or themes",
      badge: undefined as string | undefined,
      accent: "from-emerald-400 to-teal-600",
      glow: "shadow-[0_0_30px_rgba(16,185,129,0.3)]",
      locked: false,
    },
    {
      href: "/reset",
      testid: "nav-reset",
      icon: Trash2,
      title: "Delete Account",
      subtitle: "Erase all progress",
      badge: undefined as string | undefined,
      accent: "from-rose-500 to-red-700",
      glow: "shadow-[0_0_30px_rgba(239,68,68,0.3)]",
      locked: false,
    },
  ];

  return (
    <ScreenShell>
      {/* Header */}
      <header className="w-full max-w-md flex flex-col items-center mb-8 relative">
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          className="text-amber-300/90 text-xs tracking-[0.5em] font-bold mb-2 select-none"
        >
          ★ ★ ★
        </motion.div>
        <h1 className="text-5xl font-black tracking-tight text-center text-transparent bg-clip-text bg-[linear-gradient(110deg,#a78bfa,#f0abfc,#fcd34d,#a78bfa)] bg-[length:200%_auto] animate-[gradient-pan_6s_linear_infinite] drop-shadow-[0_2px_24px_rgba(167,139,250,0.5)]">
          SEXY SOAP STAR
        </h1>
        <div className="mt-2 flex items-center gap-3 text-xs font-bold tracking-[0.4em] text-amber-200/90 uppercase">
          <span className="h-px w-7 bg-gradient-to-r from-transparent to-amber-300/70" />
          Collection
          <span className="h-px w-7 bg-gradient-to-l from-transparent to-amber-300/70" />
        </div>
      </header>

      {/* Progress */}
      <div className="w-full max-w-md mb-10 px-2">
        <div className="flex justify-between items-end mb-2">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Progress</span>
          <span className="text-lg font-black text-accent drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]">
            {collection.length} / {TOTAL_CARDS}
          </span>
        </div>
        <div className="relative h-3 rounded-full bg-slate-950/80 border border-white/10 overflow-hidden shadow-inner">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ type: "spring", damping: 22, stiffness: 90 }}
            className="relative h-full rounded-full bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-amber-400 shadow-[0_0_14px_rgba(168,85,247,0.7)] overflow-hidden"
          >
            <div className="absolute inset-0 animate-[shimmer_2.5s_infinite] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
          </motion.div>
        </div>
      </div>

      {/* Nav tiles */}
      <nav className="w-full max-w-md flex flex-col gap-3">
        {tiles.map((tile, i) => {
          const Icon = tile.icon;
          const inner = (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i, type: "spring", damping: 18, stiffness: 140 }}
              whileHover={tile.locked ? undefined : { scale: 1.03 }}
              whileTap={tile.locked ? undefined : { scale: 0.97 }}
              data-testid={tile.testid}
              aria-disabled={tile.locked || undefined}
              className={`group w-full relative rounded-2xl p-[2px] bg-gradient-to-b from-white/15 to-white/[0.03] text-left ${
                tile.locked ? "cursor-not-allowed" : ""
              }`}
            >
              <div
                className={`relative flex items-center gap-3 rounded-[0.9rem] bg-gradient-to-b from-slate-900/95 to-slate-950/95 backdrop-blur-xl px-4 py-3.5 overflow-hidden ${
                  tile.locked ? "" : tile.glow
                }`}
              >
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_0%_0%,rgba(255,255,255,0.06),transparent_60%)] pointer-events-none" />
                <div
                  className={`shrink-0 grid place-items-center w-11 h-11 rounded-xl bg-gradient-to-br ${tile.accent} text-white shadow-lg ${
                    tile.locked ? "grayscale opacity-50" : ""
                  }`}
                >
                  <Icon size={22} strokeWidth={2.4} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-base font-black tracking-tight ${tile.locked ? "text-slate-400" : "text-white"}`}>
                      {tile.title}
                    </span>
                    {tile.locked ? (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-700/80 text-slate-300 text-[10px] font-black uppercase tracking-wider border border-slate-600">
                        <Lock size={10} strokeWidth={3} />
                        Soon
                      </span>
                    ) : (
                      tile.badge && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-[0_0_10px_rgba(251,191,36,0.6)]">
                          {tile.badge}
                        </span>
                      )
                    )}
                  </div>
                  <p className="text-sm text-slate-500 font-medium truncate">{tile.subtitle}</p>
                </div>
                {tile.locked ? (
                  <Lock size={20} className="shrink-0 text-slate-600" />
                ) : (
                  <ChevronRight size={22} className="shrink-0 text-slate-500 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                )}
              </div>
            </motion.div>
          );

          if (tile.locked) {
            return <div key={tile.href}>{inner}</div>;
          }
          if (tile.testid === "nav-reset") {
            return (
              <DeleteAccountTile key={tile.href}>{inner}</DeleteAccountTile>
            );
          }
          return (
            <Link key={tile.href} href={tile.href}>
              {inner}
            </Link>
          );
        })}
      </nav>
    </ScreenShell>
  );
}

function DeleteAccountTile({ children }: { children: React.ReactNode }) {
  const { username, resetCollection } = useCollectionContext();
  const queryClient = useQueryClient();
  const deleteScore = useDeleteScore();
  const { toast } = useToast();

  const handleConfirm = () => {
    const user = username;
    if (user) {
      deleteScore.mutate(
        { username: user },
        {
          onError: () =>
            toast({
              title: "Leaderboard entry may remain",
              description:
                "Your local progress was wiped, but we couldn't reach the leaderboard. It will be cleared on your next visit.",
              variant: "destructive",
            }),
          onSettled: () =>
            queryClient.invalidateQueries({ queryKey: getGetLeaderboardQueryKey() }),
        },
      );
    }
    resetCollection();
    toast({
      title: "Account deleted",
      description: "Your progress and leaderboard entry have been removed.",
    });
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete your account?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently erases your entire collection, coins and favourites, and removes
            you from the global leaderboard. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-testid="cancel-delete-account">Cancel</AlertDialogCancel>
          <AlertDialogAction
            data-testid="confirm-delete-account"
            onClick={handleConfirm}
            className="bg-red-600 text-white hover:bg-red-700 focus:ring-red-600"
          >
            Delete everything
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
