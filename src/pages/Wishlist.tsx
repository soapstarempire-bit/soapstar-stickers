import React from "react";
import { motion } from "framer-motion";
import { Sparkles, Send, Layers, Palette, MessageSquarePlus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetRequests,
  useCreateRequest,
  getGetRequestsQueryKey,
} from "@workspace/api-client-react";
import { useCollectionContext } from "../contexts/CollectionContext";
import { ScreenShell } from "../components/ScreenShell";
import { useToast } from "../hooks/use-toast";

type Kind = "card" | "theme";

const MAX_BODY = 280;

function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  const secs = Math.max(0, Math.floor((Date.now() - then) / 1000));
  if (secs < 60) return "just now";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

export default function Wishlist() {
  const { username } = useCollectionContext();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [kind, setKind] = React.useState<Kind>("card");
  const [body, setBody] = React.useState("");

  const { data, isLoading } = useGetRequests();
  const createRequest = useCreateRequest();

  const requests = data?.requests ?? [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = body.trim();
    if (!text) return;
    if (!username) {
      toast({
        title: "Pick a name first",
        description: "You need a collector name before sending requests.",
      });
      return;
    }

    createRequest.mutate(
      { data: { username, kind, body: text } },
      {
        onSuccess: () => {
          setBody("");
          queryClient.invalidateQueries({ queryKey: getGetRequestsQueryKey() });
          toast({
            title: "Request sent!",
            description: "Thanks — the studio will review your wish.",
          });
        },
        onError: () => {
          toast({
            title: "Couldn't send request",
            description: "Something went wrong. Please try again.",
          });
        },
      },
    );
  };

  return (
    <ScreenShell showBack>
      <div className="mb-4 flex items-center gap-3 text-xs font-bold tracking-[0.4em] text-emerald-200/90 uppercase">
        <span className="h-px w-7 bg-gradient-to-r from-transparent to-emerald-300/70" />
        Wishlist
        <span className="h-px w-7 bg-gradient-to-l from-transparent to-emerald-300/70" />
      </div>

      {/* Request form */}
      <div className="w-full max-w-md relative rounded-3xl p-[3px] bg-gradient-to-b from-emerald-300/50 via-teal-500/20 to-emerald-600/30 shadow-[0_0_40px_rgba(16,185,129,0.22)]">
        <div className="rounded-[1.35rem] bg-gradient-to-b from-slate-900/90 to-slate-950/90 backdrop-blur-xl p-5 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.07),transparent_60%)] pointer-events-none" />

          <div className="flex items-center justify-center gap-2 mb-1 text-slate-200 font-bold">
            <MessageSquarePlus size={16} className="text-emerald-300" />
            <span>Request a Sticker or Theme</span>
          </div>
          <p className="text-center text-xs text-slate-400 mb-5 font-medium">
            Tell the studio which stars or themes you want next.
          </p>

          <form onSubmit={handleSubmit} className="relative flex flex-col gap-4">
            {/* Kind toggle */}
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { value: "card", label: "New Sticker", icon: Layers },
                  { value: "theme", label: "New Theme", icon: Palette },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                const active = kind === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setKind(opt.value)}
                    data-testid={`kind-${opt.value}`}
                    className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition-all border ${
                      active
                        ? "bg-gradient-to-br from-emerald-400 to-teal-600 text-white border-transparent shadow-[0_0_18px_rgba(16,185,129,0.45)]"
                        : "bg-slate-900/70 text-slate-400 border-white/10 hover:text-slate-200"
                    }`}
                  >
                    <Icon size={16} strokeWidth={2.4} />
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value.slice(0, MAX_BODY))}
                rows={3}
                data-testid="request-body"
                placeholder={
                  kind === "card"
                    ? "e.g. A glamorous villain sticker with a thunderstorm backdrop"
                    : "e.g. A retro 80s soap opera theme set"
                }
                className="w-full resize-none rounded-xl bg-slate-950/70 border border-white/10 px-3.5 py-3 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-emerald-400/60 focus:ring-1 focus:ring-emerald-400/40"
              />
              <span className="absolute bottom-2 right-3 text-[10px] font-bold text-slate-600">
                {body.length}/{MAX_BODY}
              </span>
            </div>

            <button
              type="submit"
              disabled={!body.trim() || createRequest.isPending}
              data-testid="submit-request"
              className="flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-black uppercase tracking-wider text-white bg-gradient-to-r from-emerald-500 to-teal-600 shadow-[0_0_18px_rgba(16,185,129,0.5)] disabled:opacity-40 disabled:shadow-none transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Send size={15} strokeWidth={2.6} />
              {createRequest.isPending ? "Sending…" : "Send Request"}
            </button>
          </form>
        </div>
      </div>

      {/* Community feed */}
      <div className="w-full max-w-md mt-8">
        <div className="flex items-center gap-2 mb-3 px-1 text-slate-300 font-bold text-sm">
          <Sparkles size={15} className="text-emerald-300" />
          <span>Community Wishlist</span>
        </div>

        {isLoading ? (
          <p className="text-center text-sm text-slate-500 py-8">Loading wishes…</p>
        ) : requests.length === 0 ? (
          <p className="text-center text-sm text-slate-500 py-8">
            No requests yet — be the first to wish for a sticker!
          </p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {requests.map((r, i) => (
              <motion.li
                key={r.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(0.04 * i, 0.4), type: "spring", damping: 18, stiffness: 140 }}
                data-testid={`request-${r.id}`}
                className="relative rounded-2xl p-[1.5px] bg-gradient-to-b from-white/15 to-white/[0.03]"
              >
                <div className="rounded-[0.85rem] bg-gradient-to-b from-slate-900/95 to-slate-950/95 px-4 py-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-sm font-black text-emerald-200 truncate">{r.username}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        r.kind === "card"
                          ? "bg-indigo-500/80 text-white"
                          : "bg-fuchsia-500/80 text-white"
                      }`}
                    >
                      {r.kind === "card" ? "sticker" : r.kind}
                    </span>
                    <span className="ml-auto text-[10px] font-semibold text-slate-500 shrink-0">
                      {timeAgo(r.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 break-words">{r.body}</p>
                </div>
              </motion.li>
            ))}
          </ul>
        )}
      </div>
    </ScreenShell>
  );
}
