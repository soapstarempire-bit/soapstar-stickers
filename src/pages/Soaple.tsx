import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Delete, CornerDownLeft, Coins, Sparkles, RotateCcw } from "lucide-react";
import { ScreenShell } from "../components/ScreenShell";
import { useCollectionContext } from "../contexts/CollectionContext";
import {
  SOAPLE_MAX_GUESSES,
  getDailyAnswer,
  scoreGuess,
  soapleDayKey,
  soapleReward,
  type LetterState,
} from "../data/soaple";

type Status = "playing" | "won" | "lost";

interface SavedState {
  day: string;
  guesses: string[];
  status: Status;
  reward: number;
}

const KEY_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

function storageKey(day: string) {
  return `soaple:${day}`;
}

function isStatus(s: unknown): s is Status {
  return s === "playing" || s === "won" || s === "lost";
}

function loadState(day: string): SavedState | null {
  try {
    const raw = localStorage.getItem(storageKey(day));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    if (!parsed || parsed.day !== day) return null;
    if (!Array.isArray(parsed.guesses) || !parsed.guesses.every((g) => typeof g === "string")) {
      return null;
    }
    if (!isStatus(parsed.status)) return null;
    if (typeof parsed.reward !== "number" || !Number.isFinite(parsed.reward)) return null;
    return { day, guesses: parsed.guesses, status: parsed.status, reward: parsed.reward };
  } catch {
    return null;
  }
}

const stateColors: Record<LetterState, string> = {
  correct: "bg-emerald-500 border-emerald-400 text-white",
  present: "bg-amber-400 border-amber-300 text-slate-900",
  absent: "bg-slate-800 border-slate-700 text-slate-400",
};

const keyColors: Record<LetterState, string> = {
  correct: "bg-emerald-500 text-white",
  present: "bg-amber-400 text-slate-900",
  absent: "bg-slate-900 text-slate-600",
};

function Tile({
  letter,
  state,
  revealed,
  index,
}: {
  letter: string;
  state: LetterState | null;
  revealed: boolean;
  index: number;
}) {
  const base =
    "aspect-square flex items-center justify-center text-2xl sm:text-3xl font-black uppercase border-2 select-none";
  if (revealed && state) {
    return (
      <motion.div
        initial={{ rotateX: 0 }}
        animate={{ rotateX: [0, 90, 0] }}
        transition={{ duration: 0.45, delay: index * 0.12, times: [0, 0.5, 1] }}
        className={`${base} ${stateColors[state]}`}
      >
        {letter}
      </motion.div>
    );
  }
  return (
    <div
      className={`${base} ${
        letter ? "border-slate-500 text-white bg-slate-900/60" : "border-slate-700 bg-slate-900/30"
      }`}
    >
      {letter}
    </div>
  );
}

export default function Soaple() {
  const { coins, addCoins, username } = useCollectionContext();

  const day = useMemo(() => soapleDayKey(), []);
  const answer = useMemo(() => getDailyAnswer(day, username ?? ""), [day, username]);
  const wordLen = answer.word.length;

  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  const [status, setStatus] = useState<Status>("playing");
  const [reward, setReward] = useState(0);
  const [shake, setShake] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const rewardedRef = useRef(false);

  // Hydrate today's saved progress.
  useEffect(() => {
    const saved = loadState(day);
    if (saved) {
      setGuesses(saved.guesses);
      setStatus(saved.status);
      setReward(saved.reward);
      rewardedRef.current = saved.status !== "playing";
    }
  }, [day]);

  const persist = useCallback(
    (next: { guesses: string[]; status: Status; reward: number }) => {
      const payload: SavedState = { day, ...next };
      localStorage.setItem(storageKey(day), JSON.stringify(payload));
    },
    [day],
  );

  const flashToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 1600);
  }, []);

  const finish = useCallback(
    (finalGuesses: string[], won: boolean) => {
      const earned = soapleReward(won, finalGuesses.length);
      const nextStatus: Status = won ? "won" : "lost";
      // Cross-tab guard: if another tab already finished & paid out today, skip.
      const existing = loadState(day);
      const alreadyFinished = existing?.status === "won" || existing?.status === "lost";
      setStatus(nextStatus);
      setReward(earned);
      persist({ guesses: finalGuesses, status: nextStatus, reward: earned });
      if (!rewardedRef.current && !alreadyFinished) {
        rewardedRef.current = true;
        addCoins(earned);
      }
    },
    [addCoins, persist, day],
  );

  const submit = useCallback(() => {
    if (status !== "playing") return;
    if (current.length !== wordLen) {
      setShake(true);
      window.setTimeout(() => setShake(false), 400);
      flashToast(`Needs ${wordLen} letters`);
      return;
    }
    const nextGuesses = [...guesses, current.toUpperCase()];
    setGuesses(nextGuesses);
    setCurrent("");

    if (current.toUpperCase() === answer.word) {
      finish(nextGuesses, true);
    } else if (nextGuesses.length >= SOAPLE_MAX_GUESSES) {
      finish(nextGuesses, false);
    } else {
      persist({ guesses: nextGuesses, status: "playing", reward: 0 });
    }
  }, [answer.word, current, finish, flashToast, guesses, persist, status, wordLen]);

  const pressKey = useCallback(
    (key: string) => {
      if (status !== "playing") return;
      if (key === "ENTER") {
        submit();
      } else if (key === "BACK") {
        setCurrent((c) => c.slice(0, -1));
      } else if (/^[A-Z]$/.test(key)) {
        setCurrent((c) => (c.length < wordLen ? c + key : c));
      }
    },
    [status, submit, wordLen],
  );

  // Physical keyboard support.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Enter") pressKey("ENTER");
      else if (e.key === "Backspace") pressKey("BACK");
      else if (/^[a-zA-Z]$/.test(e.key)) pressKey(e.key.toUpperCase());
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [pressKey]);

  // Scored rows for already-submitted guesses.
  const scoredRows = useMemo(
    () => guesses.map((g) => ({ guess: g, states: scoreGuess(g, answer.word) })),
    [guesses, answer.word],
  );

  // Best-known state per letter for keyboard colouring.
  const keyStates = useMemo(() => {
    const map = new Map<string, LetterState>();
    const rank: Record<LetterState, number> = { absent: 0, present: 1, correct: 2 };
    for (const row of scoredRows) {
      row.guess.split("").forEach((ch, i) => {
        const prev = map.get(ch);
        const s = row.states[i];
        if (!prev || rank[s] > rank[prev]) map.set(ch, s);
      });
    }
    return map;
  }, [scoredRows]);

  const rows = Array.from({ length: SOAPLE_MAX_GUESSES });

  return (
    <ScreenShell showBack>
      <div className="w-full max-w-md mx-auto flex flex-col items-center">
        <div className="text-center mb-2">
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center justify-center gap-2">
            <Sparkles className="text-rose-300" size={22} /> Soap-le
          </h1>
          <p className="text-sm text-slate-400 font-medium mt-1">
            Guess today's soap star — a first or last name in {wordLen} letters.
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-full px-3 py-1 mb-5">
          <Coins size={13} /> {coins.toLocaleString()} coins
        </div>

        {/* Guess grid */}
        <motion.div
          animate={shake ? { x: [0, -8, 8, -6, 6, 0] } : {}}
          transition={{ duration: 0.4 }}
          className="w-full flex flex-col gap-1.5 mb-5"
          data-testid="soaple-grid"
        >
          {rows.map((_, r) => {
            const scored = scoredRows[r];
            const isCurrentRow = r === guesses.length && status === "playing";
            const letters = Array.from({ length: wordLen });
            return (
              <div
                key={r}
                className="grid gap-1.5"
                style={{ gridTemplateColumns: `repeat(${wordLen}, minmax(0, 1fr))` }}
              >
                {letters.map((__, c) => {
                  const letter = scored
                    ? scored.guess[c] ?? ""
                    : isCurrentRow
                      ? current[c] ?? ""
                      : "";
                  return (
                    <Tile
                      key={c}
                      index={c}
                      letter={letter}
                      state={scored ? scored.states[c] : null}
                      revealed={!!scored}
                    />
                  );
                })}
              </div>
            );
          })}
        </motion.div>

        {/* Result banner */}
        {status !== "playing" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`w-full rounded-2xl border p-4 mb-5 text-center ${
              status === "won"
                ? "border-emerald-500/40 bg-emerald-500/10"
                : "border-rose-500/40 bg-rose-500/10"
            }`}
            data-testid="soaple-result"
          >
            <p className="text-lg font-black text-white">
              {status === "won" ? "Spotless!" : "Out of guesses"}
            </p>
            <p className="text-sm text-slate-300 mt-0.5">
              The star was <span className="font-bold text-white">{answer.word}</span>
              {answer.stars.length > 0 && (
                <span className="text-slate-400"> — {answer.stars.join(", ")}</span>
              )}
            </p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-amber-300 font-black">
              <Coins size={15} /> +{reward} coins
            </p>
            <p className="text-xs text-slate-500 mt-2 flex items-center justify-center gap-1">
              <RotateCcw size={12} /> New star tomorrow
            </p>
          </motion.div>
        )}

        {/* Toast */}
        {toast && (
          <div className="mb-3 text-xs font-bold text-white bg-slate-700 rounded-full px-3 py-1.5">
            {toast}
          </div>
        )}

        {/* On-screen keyboard */}
        <div className="w-full flex flex-col gap-1.5 select-none">
          {KEY_ROWS.map((row, i) => (
            <div key={i} className="flex justify-center gap-1.5">
              {i === 2 && (
                <button
                  onClick={() => pressKey("ENTER")}
                  disabled={status !== "playing"}
                  className="flex-[1.5] grid place-items-center rounded-md bg-slate-700 text-white text-[11px] font-black uppercase py-3.5 disabled:opacity-40"
                  data-testid="soaple-enter"
                >
                  <CornerDownLeft size={16} />
                </button>
              )}
              {row.split("").map((k) => {
                const st = keyStates.get(k);
                return (
                  <button
                    key={k}
                    onClick={() => pressKey(k)}
                    disabled={status !== "playing"}
                    className={`flex-1 grid place-items-center rounded-md text-sm font-black uppercase py-3.5 transition-colors disabled:opacity-60 ${
                      st ? keyColors[st] : "bg-slate-700 text-white"
                    }`}
                    data-testid={`soaple-key-${k}`}
                  >
                    {k}
                  </button>
                );
              })}
              {i === 2 && (
                <button
                  onClick={() => pressKey("BACK")}
                  disabled={status !== "playing"}
                  className="flex-[1.5] grid place-items-center rounded-md bg-slate-700 text-white py-3.5 disabled:opacity-40"
                  data-testid="soaple-backspace"
                >
                  <Delete size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </ScreenShell>
  );
}
