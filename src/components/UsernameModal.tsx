import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Sparkles } from "lucide-react";

export const UsernameModal: React.FC<{
  isOpen: boolean;
  onSave: (name: string) => void;
}> = ({ isOpen, onSave }) => {
  const [name, setName] = useState("");
  const trimmed = name.trim();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    onSave(trimmed);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-slate-950/80 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="w-full max-w-sm rounded-3xl p-[3px] bg-gradient-to-b from-amber-300/60 via-fuchsia-500/30 to-indigo-500/40 shadow-[0_0_60px_rgba(167,139,250,0.35)]"
          >
            <div className="rounded-[1.35rem] bg-gradient-to-b from-slate-900/95 to-slate-950/95 p-7 flex flex-col items-center relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.07),transparent_60%)] pointer-events-none" />

              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-fuchsia-500 shadow-[0_0_30px_rgba(251,191,36,0.5)]">
                <Star size={28} className="text-slate-900" strokeWidth={2.6} />
              </div>

              <h2 className="text-2xl font-black text-white mb-1 text-center">
                Welcome, soap star!
              </h2>
              <p className="text-sm text-slate-400 font-medium mb-6 text-center">
                Pick a username to start your collection.
              </p>

              <form onSubmit={handleSubmit} className="w-full flex flex-col items-center">
                <input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={20}
                  placeholder="Your username"
                  data-testid="input-username"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-800/80 border-2 border-slate-700 focus:border-fuchsia-400 outline-none text-white text-center text-lg font-bold placeholder:text-slate-500 transition-colors"
                />
                <p className="mt-2 mb-6 text-xs text-fuchsia-300/80 font-semibold text-center">
                  (Twitter/X username recommended)
                </p>

                <motion.button
                  type="submit"
                  disabled={!trimmed}
                  whileHover={trimmed ? { scale: 1.05 } : undefined}
                  whileTap={trimmed ? { scale: 0.95 } : undefined}
                  data-testid="button-save-username"
                  className={`px-8 py-3.5 rounded-2xl font-black text-lg border-2 flex items-center gap-2 relative overflow-hidden transition-colors ${
                    trimmed
                      ? "bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-indigo-400 shadow-[0_0_30px_rgba(99,102,241,0.5)] hover:from-indigo-400 hover:to-purple-500"
                      : "bg-slate-800/70 text-slate-500 border-slate-700 cursor-not-allowed"
                  }`}
                >
                  <Sparkles size={20} strokeWidth={2.6} />
                  START COLLECTING
                  {trimmed && (
                    <div className="absolute inset-0 -translate-x-[150%] animate-[shimmer_3s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg]" />
                  )}
                </motion.button>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
