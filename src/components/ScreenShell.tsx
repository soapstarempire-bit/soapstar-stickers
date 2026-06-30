import React from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { ChevronLeft } from "lucide-react";

interface ScreenShellProps {
  children: React.ReactNode;
  showBack?: boolean;
}

export const ScreenShell: React.FC<ScreenShellProps> = ({ children, showBack = false }) => {
  return (
    <div className="relative min-h-screen bg-background text-foreground flex flex-col items-center pb-12 pt-8 px-4 selection:bg-primary/30 overflow-hidden">
      {/* Ambient spotlight backdrop */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,hsl(262_70%_28%/0.6),transparent_55%)]" />
        <motion.div
          animate={{ x: ["-8%", "8%", "-8%"], y: ["-4%", "6%", "-4%"], opacity: [0.4, 0.7, 0.4] }}
          transition={{ repeat: Infinity, duration: 16, ease: "easeInOut" }}
          className="absolute -top-1/4 left-1/2 -translate-x-1/2 w-[120vw] h-[60vh] rounded-full bg-[radial-gradient(circle,hsl(280_85%_55%/0.35),transparent_70%)] blur-3xl"
        />
        <motion.div
          animate={{ x: ["6%", "-6%", "6%"], opacity: [0.2, 0.45, 0.2] }}
          transition={{ repeat: Infinity, duration: 20, ease: "easeInOut" }}
          className="absolute bottom-[-10%] right-[-10%] w-[80vw] h-[55vh] rounded-full bg-[radial-gradient(circle,hsl(45_90%_50%/0.2),transparent_70%)] blur-3xl"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,hsl(220_60%_4%/0.92))]" />
      </div>

      {showBack && (
        <div className="w-full max-w-md mb-4">
          <Link href="/">
            <button
              data-testid="button-back-home"
              className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-slate-800/70 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <ChevronLeft size={16} />
              Home
            </button>
          </Link>
        </div>
      )}

      {children}
    </div>
  );
};
