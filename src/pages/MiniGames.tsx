import React from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Gamepad2, Sparkles, Coins, Lock, Gift, type LucideIcon } from "lucide-react";
import { ScreenShell } from "../components/ScreenShell";

interface GameTile {
  href: string;
  testid: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  accent: string;
  glow: string;
  locked: boolean;
}

const games: GameTile[] = [
  {
    href: "/mini-games/soaple",
    testid: "game-soaple",
    title: "Soap-le",
    subtitle: "Guess the soap star in 6 tries · up to 50 coins",
    icon: Sparkles,
    accent: "from-rose-400 to-fuchsia-600",
    glow: "shadow-[0_0_30px_rgba(244,63,94,0.3)]",
    locked: false,
  },
  {
    href: "/mini-games/spin",
    testid: "game-spin",
    title: "Daily Spin",
    subtitle: "Spin once a day · coins, packs & rare stickers",
    icon: Gift,
    accent: "from-amber-400 to-fuchsia-600",
    glow: "shadow-[0_0_30px_rgba(245,158,11,0.3)]",
    locked: false,
  },
];

export default function MiniGames() {
  return (
    <ScreenShell showBack>
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center justify-center gap-2">
            <Gamepad2 className="text-cyan-300" size={24} /> Mini Games
          </h1>
          <p className="text-sm text-slate-400 font-medium mt-1">
            Play daily challenges to earn coins for packs.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {games.map((g, i) => {
            const inner = (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={g.locked ? undefined : { scale: 1.03 }}
                whileTap={g.locked ? undefined : { scale: 0.97 }}
                className={`relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 p-4 ${
                  g.locked ? "cursor-not-allowed" : g.glow
                }`}
                data-testid={g.testid}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`grid place-items-center w-12 h-12 rounded-xl bg-gradient-to-br ${g.accent} ${
                      g.locked ? "grayscale opacity-50" : ""
                    }`}
                  >
                    <g.icon size={22} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-base font-black tracking-tight ${
                        g.locked ? "text-slate-400" : "text-white"
                      }`}
                    >
                      {g.title}
                    </p>
                    <p className="text-xs text-slate-400 font-medium flex items-center gap-1">
                      {g.locked ? <Lock size={11} /> : <Coins size={11} />}
                      {g.subtitle}
                    </p>
                  </div>
                </div>
              </motion.div>
            );

            if (g.locked) return <div key={g.href}>{inner}</div>;
            return (
              <Link key={g.href} href={g.href}>
                {inner}
              </Link>
            );
          })}
        </div>
      </div>
    </ScreenShell>
  );
}
