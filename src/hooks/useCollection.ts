import { useState, useEffect, useRef } from "react";
import { CARDS, Rarity } from "../data/cards";

const COLLECTION_KEY = "soapCollection";
const DUPLICATES_KEY = "soapDuplicates";
const PENDING_KEY = "soapPending";
const STARTER_KEY = "soapStarterClaimed";
const FREE_PACK_KEY = "soapLastFreePack";
const COINS_KEY = "soapCoins";
const COMMON_USES_KEY = "soapCommonUses";
const RARE_USES_KEY = "soapRareUses";
const USERNAME_KEY = "soapUsername";
const FAVORITES_KEY = "soapFavorites";

// Mini-game progress is stored under per-day keys (e.g. "soaple:2026-06-30",
// "soapSpin:2026-06-30"), so deleting an account must clear every key with these
// prefixes, not just today's.
const MINIGAME_KEY_PREFIXES = ["soaple:", "soapSpin:"];

// Remove every localStorage key beginning with one of the given prefixes.
function removeKeysByPrefix(prefixes: string[]) {
  try {
    const toRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && prefixes.some((p) => key.startsWith(p))) toRemove.push(key);
    }
    for (const key of toRemove) localStorage.removeItem(key);
  } catch {}
}

export const MAX_FAVORITES = 5;

export const STARTER_PACK_SIZE = 10;
export const REGULAR_PACK_SIZE = 5;
export const COMMON_PACK_SIZE = 5;
export const COMMON_PACK_COST = 50;
export const COMMON_PACK_DAILY_LIMIT = 2;
export const RARE_PACK_SIZE = 5;
export const RARE_PACK_COST = 150;
export const RARE_PACK_DAILY_LIMIT = 1;
export const FREE_PACK_INTERVAL_MS = 24 * 60 * 60 * 1000;

export type PackMode = "standard" | "boosted" | "common";

// Tracks how many times a purchasable pack has been bought on a given local day.
type DailyUses = { day: string; count: number };

// Local calendar-day key (YYYY-MM-DD) used to reset daily purchase limits.
function todayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseDailyUses(raw: string | null): DailyUses | null {
  if (raw === null) return null;
  try {
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.day === "string" &&
      Number.isFinite(parsed.count)
    ) {
      return { day: parsed.day, count: Math.max(0, Math.floor(parsed.count)) };
    }
  } catch {}
  return null;
}

// Coins earned when a spare card is sold, by rarity.
export const COIN_VALUES: Record<Rarity, number> = {
  common: 5,
  uncommon: 12,
  rare: 30,
  legendary: 100,
};

const RARITY_ORDER = { common: 0, uncommon: 1, rare: 2, legendary: 3 };

const BY_RARITY = {
  common:    CARDS.filter(c => c.rarity === "common").map(c => c.id),
  uncommon:  CARDS.filter(c => c.rarity === "uncommon").map(c => c.id),
  rare:      CARDS.filter(c => c.rarity === "rare").map(c => c.id),
  legendary: CARDS.filter(c => c.rarity === "legendary").map(c => c.id),
};

function pick(pool: number[]): number {
  return pool[Math.floor(Math.random() * pool.length)];
}

function drawRarity(): "common" | "uncommon" | "rare" | "legendary" {
  const roll = Math.random() * 100;
  if (roll < 3)  return "legendary"; // 3%
  if (roll < 11) return "rare";      // 8%
  if (roll < 27) return "uncommon";  // 16%
  return "common";                   // 73%
}

// Boosted odds used by the Rare Pack.
function drawRarityBoosted(): "common" | "uncommon" | "rare" | "legendary" {
  const roll = Math.random() * 100;
  if (roll < 12) return "legendary"; // 12%
  if (roll < 40) return "rare";      // 28%
  if (roll < 75) return "uncommon";  // 35%
  return "common";                   // 25%
}

export function useCollection() {
  const [collection, setCollection] = useState<number[]>([]);
  const [duplicates, setDuplicates] = useState<Record<number, number>>({});
  const [pending, setPending] = useState<number[]>([]);
  const [starterClaimed, setStarterClaimed] = useState(false);
  const [lastFreePackAt, setLastFreePackAt] = useState<number | null>(null);
  const [coins, setCoins] = useState(0);
  const [commonUses, setCommonUses] = useState<DailyUses>({ day: "", count: 0 });
  const [rareUses, setRareUses] = useState<DailyUses>({ day: "", count: 0 });
  const [username, setUsername] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<number[]>([]);
  // True once the initial localStorage read has run, so the UI doesn't flash the
  // first-run username prompt before stored data is loaded.
  const [hydrated, setHydrated] = useState(false);

  // Live mirrors of state so mutators compute from the latest values even when
  // called multiple times before React commits a re-render.
  const collectionRef = useRef<number[]>([]);
  const duplicatesRef = useRef<Record<number, number>>({});
  const pendingRef = useRef<number[]>([]);
  const coinsRef = useRef(0);
  const commonUsesRef = useRef<DailyUses>({ day: "", count: 0 });
  const rareUsesRef = useRef<DailyUses>({ day: "", count: 0 });
  const favoritesRef = useRef<number[]>([]);
  useEffect(() => { collectionRef.current = collection; }, [collection]);
  useEffect(() => { duplicatesRef.current = duplicates; }, [duplicates]);
  useEffect(() => { pendingRef.current = pending; }, [pending]);
  useEffect(() => { coinsRef.current = coins; }, [coins]);
  useEffect(() => { commonUsesRef.current = commonUses; }, [commonUses]);
  useEffect(() => { rareUsesRef.current = rareUses; }, [rareUses]);
  useEffect(() => { favoritesRef.current = favorites; }, [favorites]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(COLLECTION_KEY);
      if (stored) setCollection(JSON.parse(stored));
    } catch {}
    try {
      const stored = localStorage.getItem(DUPLICATES_KEY);
      if (stored) setDuplicates(JSON.parse(stored));
    } catch {}
    try {
      const stored = localStorage.getItem(PENDING_KEY);
      if (stored) setPending(JSON.parse(stored));
    } catch {}
    try {
      setStarterClaimed(localStorage.getItem(STARTER_KEY) === "1");
    } catch {}
    try {
      const stored = localStorage.getItem(FREE_PACK_KEY);
      const parsed = stored === null ? NaN : Number(stored);
      if (Number.isFinite(parsed)) setLastFreePackAt(parsed);
    } catch {}
    try {
      const stored = localStorage.getItem(COINS_KEY);
      const parsed = stored === null ? NaN : Number(stored);
      if (Number.isFinite(parsed)) setCoins(Math.max(0, Math.floor(parsed)));
    } catch {}
    const commonStored = parseDailyUses(localStorage.getItem(COMMON_USES_KEY));
    if (commonStored) setCommonUses(commonStored);
    const rareStored = parseDailyUses(localStorage.getItem(RARE_USES_KEY));
    if (rareStored) setRareUses(rareStored);
    try {
      const stored = localStorage.getItem(USERNAME_KEY);
      if (stored && stored.trim()) setUsername(stored);
    } catch {}
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const clean = parsed
            .filter((n) => typeof n === "number")
            .slice(0, MAX_FAVORITES);
          setFavorites(clean);
        }
      }
    } catch {}
    setHydrated(true);
  }, []);

  // Stash a freshly opened pack. Brand-new cards become "pending" (waiting to be
  // stuck into the binder); cards already owned or already pending count as duplicates.
  const stashPack = (newIds: number[]) => {
    const updatedDuplicates = { ...duplicatesRef.current };
    const owned = new Set(collectionRef.current);
    const pend = new Set(pendingRef.current);
    for (const id of newIds) {
      if (owned.has(id) || pend.has(id)) {
        updatedDuplicates[id] = (updatedDuplicates[id] ?? 0) + 1;
      } else {
        pend.add(id);
      }
    }
    const updatedPending = Array.from(pend);
    duplicatesRef.current = updatedDuplicates;
    pendingRef.current = updatedPending;
    setDuplicates(updatedDuplicates);
    setPending(updatedPending);
    localStorage.setItem(DUPLICATES_KEY, JSON.stringify(updatedDuplicates));
    localStorage.setItem(PENDING_KEY, JSON.stringify(updatedPending));
  };

  // Stick a pending sticker into the binder.
  const stickIn = (id: number) => {
    const updatedPending = pendingRef.current.filter((p) => p !== id);
    const updatedCollection = collectionRef.current.includes(id)
      ? collectionRef.current
      : [...collectionRef.current, id];
    pendingRef.current = updatedPending;
    collectionRef.current = updatedCollection;
    setPending(updatedPending);
    setCollection(updatedCollection);
    localStorage.setItem(PENDING_KEY, JSON.stringify(updatedPending));
    localStorage.setItem(COLLECTION_KEY, JSON.stringify(updatedCollection));
  };

  // Stick in many at once (e.g. every pending sticker on a page).
  const stickInMany = (ids: number[]) => {
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    const updatedPending = pendingRef.current.filter((p) => !idSet.has(p));
    const updatedCollection = Array.from(new Set([...collectionRef.current, ...ids]));
    pendingRef.current = updatedPending;
    collectionRef.current = updatedCollection;
    setPending(updatedPending);
    setCollection(updatedCollection);
    localStorage.setItem(PENDING_KEY, JSON.stringify(updatedPending));
    localStorage.setItem(COLLECTION_KEY, JSON.stringify(updatedCollection));
  };

  const drawPack = (count: number = REGULAR_PACK_SIZE, mode: PackMode = "standard"): number[] => {
    const drawn: number[] = [];
    for (let i = 0; i < count; i++) {
      const rarity =
        mode === "common" ? "common" : mode === "boosted" ? drawRarityBoosted() : drawRarity();
      const pool = BY_RARITY[rarity];
      drawn.push(pool.length > 0 ? pick(pool) : pick(BY_RARITY.common));
    }
    // Sort so commons are at the front, legendaries at the back
    drawn.sort((a, b) => {
      const ra = CARDS.find(c => c.id === a)?.rarity ?? "common";
      const rb = CARDS.find(c => c.id === b)?.rarity ?? "common";
      return RARITY_ORDER[ra] - RARITY_ORDER[rb];
    });
    return drawn;
  };

  const totalDuplicates = Object.values(duplicates).reduce((sum, n) => sum + n, 0);

  const writeCoins = (next: number) => {
    coinsRef.current = next;
    setCoins(next);
    localStorage.setItem(COINS_KEY, JSON.stringify(next));
  };

  // Sell one spare copy of a card for coins based on its rarity.
  const sellDuplicate = (id: number) => {
    const count = duplicatesRef.current[id] ?? 0;
    if (count <= 0) return;
    const card = CARDS.find((c) => c.id === id);
    if (!card) return;
    const updated = { ...duplicatesRef.current };
    if (count - 1 <= 0) delete updated[id];
    else updated[id] = count - 1;
    duplicatesRef.current = updated;
    setDuplicates(updated);
    localStorage.setItem(DUPLICATES_KEY, JSON.stringify(updated));
    writeCoins(coinsRef.current + COIN_VALUES[card.rarity]);
  };

  // Sell every spare card at once.
  const sellAllDuplicates = () => {
    let earned = 0;
    for (const [idStr, count] of Object.entries(duplicatesRef.current)) {
      const card = CARDS.find((c) => c.id === Number(idStr));
      if (card) earned += COIN_VALUES[card.rarity] * count;
    }
    if (earned === 0) return;
    duplicatesRef.current = {};
    setDuplicates({});
    localStorage.setItem(DUPLICATES_KEY, JSON.stringify({}));
    writeCoins(coinsRef.current + earned);
  };

  // Total coins all current spares are worth.
  const duplicatesValue = Object.entries(duplicates).reduce((sum, [idStr, count]) => {
    const card = CARDS.find((c) => c.id === Number(idStr));
    return card ? sum + COIN_VALUES[card.rarity] * count : sum;
  }, 0);

  // Spend coins (e.g. buying a Rare Pack). Returns false if not enough coins.
  const spendCoins = (amount: number): boolean => {
    if (coinsRef.current < amount) return false;
    writeCoins(coinsRef.current - amount);
    return true;
  };

  // Award coins (e.g. mini-game rewards). Ignores non-positive amounts.
  const addCoins = (amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    writeCoins(coinsRef.current + Math.floor(amount));
  };

  // Mark the one-time starter pack as claimed.
  const claimStarter = () => {
    setStarterClaimed(true);
    localStorage.setItem(STARTER_KEY, "1");
  };

  // Save the player's chosen username (trimmed). Ignores empty input.
  const saveUsername = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setUsername(trimmed);
    localStorage.setItem(USERNAME_KEY, trimmed);
  };

  // Record that the 24h free pack was just opened, restarting the cooldown.
  const claimFreePack = () => {
    const now = Date.now();
    setLastFreePackAt(now);
    localStorage.setItem(FREE_PACK_KEY, String(now));
  };

  // Timestamp (ms) at which the next free pack becomes available, or null if ready now.
  const freePackReadyAt =
    lastFreePackAt === null ? null : lastFreePackAt + FREE_PACK_INTERVAL_MS;

  // How many of each purchasable pack have been bought today (0 once the day rolls over).
  const today = todayKey();
  const commonPacksToday = commonUses.day === today ? commonUses.count : 0;
  const rarePacksToday = rareUses.day === today ? rareUses.count : 0;

  const writeCommonUses = (next: DailyUses) => {
    commonUsesRef.current = next;
    setCommonUses(next);
    localStorage.setItem(COMMON_USES_KEY, JSON.stringify(next));
  };

  const writeRareUses = (next: DailyUses) => {
    rareUsesRef.current = next;
    setRareUses(next);
    localStorage.setItem(RARE_USES_KEY, JSON.stringify(next));
  };

  // Atomically buy a purchasable pack: re-checks today's limit and coin balance
  // from refs (not stale render state), spends coins, records the use, and returns
  // the drawn cards. Returns null if the limit is hit or the player can't afford it.
  // Doing the check + spend + record in one call prevents rapid double-clicks from
  // exceeding the daily limit before React re-renders.
  const buyPack = (kind: "common" | "rare"): number[] | null => {
    const day = todayKey();
    if (kind === "common") {
      const cur = commonUsesRef.current;
      const used = cur.day === day ? cur.count : 0;
      if (used >= COMMON_PACK_DAILY_LIMIT) return null;
      if (!spendCoins(COMMON_PACK_COST)) return null;
      writeCommonUses({ day, count: used + 1 });
      return drawPack(COMMON_PACK_SIZE, "common");
    }
    const cur = rareUsesRef.current;
    const used = cur.day === day ? cur.count : 0;
    if (used >= RARE_PACK_DAILY_LIMIT) return null;
    if (!spendCoins(RARE_PACK_COST)) return null;
    writeRareUses({ day, count: used + 1 });
    return drawPack(RARE_PACK_SIZE, "boosted");
  };

  // Toggle a card in/out of the showcase favorites. Only owned cards can be
  // favorited, and at most MAX_FAVORITES can be selected at once. Uses a ref so
  // rapid taps don't race on stale state.
  const toggleFavorite = (id: number): boolean => {
    const current = favoritesRef.current;
    if (current.includes(id)) {
      const next = current.filter((n) => n !== id);
      favoritesRef.current = next;
      setFavorites(next);
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      return true;
    }
    if (!collectionRef.current.includes(id)) return false;
    if (current.length >= MAX_FAVORITES) return false;
    const next = [...current, id];
    favoritesRef.current = next;
    setFavorites(next);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
    return true;
  };

  const resetCollection = () => {
    localStorage.removeItem(COLLECTION_KEY);
    localStorage.removeItem(DUPLICATES_KEY);
    localStorage.removeItem(PENDING_KEY);
    localStorage.removeItem(STARTER_KEY);
    localStorage.removeItem(FREE_PACK_KEY);
    localStorage.removeItem(COINS_KEY);
    localStorage.removeItem(COMMON_USES_KEY);
    localStorage.removeItem(RARE_USES_KEY);
    localStorage.removeItem(USERNAME_KEY);
    localStorage.removeItem(FAVORITES_KEY);
    removeKeysByPrefix(MINIGAME_KEY_PREFIXES);
    collectionRef.current = [];
    duplicatesRef.current = {};
    pendingRef.current = [];
    coinsRef.current = 0;
    commonUsesRef.current = { day: "", count: 0 };
    rareUsesRef.current = { day: "", count: 0 };
    favoritesRef.current = [];
    setCollection([]);
    setDuplicates({});
    setPending([]);
    setStarterClaimed(false);
    setLastFreePackAt(null);
    setCoins(0);
    setCommonUses({ day: "", count: 0 });
    setRareUses({ day: "", count: 0 });
    setUsername(null);
    setFavorites([]);
  };

  return {
    collection,
    duplicates,
    pending,
    totalDuplicates,
    duplicatesValue,
    coins,
    starterClaimed,
    freePackReadyAt,
    commonPacksToday,
    rarePacksToday,
    username,
    favorites,
    toggleFavorite,
    hydrated,
    stashPack,
    stickIn,
    stickInMany,
    drawPack,
    sellDuplicate,
    sellAllDuplicates,
    spendCoins,
    addCoins,
    claimStarter,
    claimFreePack,
    saveUsername,
    buyPack,
    resetCollection,
  };
}
