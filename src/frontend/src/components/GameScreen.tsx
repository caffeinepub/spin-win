import { LogOut, Star } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useSaveProfile,
  useSpin,
  useSpinHistory,
  useUserProfile,
} from "../hooks/useQueries";
import SpinHistory from "./SpinHistory";
import SpinWheel from "./SpinWheel";

const PENDING_USERNAME_KEY = "spinwin_pending_username";

export default function GameScreen() {
  const { clear, identity } = useInternetIdentity();
  const { data: profile, isLoading: profileLoading } = useUserProfile();
  const { data: history = [], isLoading: historyLoading } = useSpinHistory();
  const spinMutation = useSpin();
  const saveProfileMutation = useSaveProfile();

  const [isSpinning, setIsSpinning] = useState(false);
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const [resultPositive, setResultPositive] = useState(true);
  const scoreRef = useRef<HTMLDivElement>(null);

  // Save pending username from registration once profile is loaded and missing
  useEffect(() => {
    if (profileLoading) return;
    const pendingUsername = sessionStorage.getItem(PENDING_USERNAME_KEY);
    if (pendingUsername && !profile) {
      sessionStorage.removeItem(PENDING_USERNAME_KEY);
      saveProfileMutation.mutate({ username: pendingUsername, score: 0 });
    } else if (pendingUsername && profile) {
      // Profile already exists (returning user), just clear pending
      sessionStorage.removeItem(PENDING_USERNAME_KEY);
    }
  }, [profile, profileLoading, saveProfileMutation.mutate]);

  const handleSpinEnd = async (value: number) => {
    try {
      await spinMutation.mutateAsync(value);
      const positive = value > 0;
      setResultPositive(positive);
      const msg = positive
        ? `You won +${value} points! 🎉`
        : `You lost ${Math.abs(value)} points! 😬`;
      setResultMessage(msg);

      if (scoreRef.current) {
        scoreRef.current.classList.remove("score-pop");
        void scoreRef.current.offsetWidth;
        scoreRef.current.classList.add("score-pop");
      }

      if (positive) {
        toast.success(msg, { id: "spin-result" });
      } else {
        toast.error(msg, { id: "spin-result" });
      }

      setTimeout(() => setResultMessage(null), 3500);
    } catch {
      toast.error("Spin failed — try again!");
      setIsSpinning(false);
    }
  };

  const score = profile?.score ?? 0;
  const username =
    profile?.username ??
    identity?.getPrincipal().toString().slice(0, 8) ??
    "Player";

  return (
    <div className="game-bg min-h-dvh flex flex-col">
      <header
        className="sticky top-0 z-20 flex items-center justify-between px-4 py-3"
        style={{
          background: "oklch(0.14 0.025 285 / 0.95)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid oklch(0.25 0.04 285)",
        }}
      >
        <div
          className="font-display font-black text-xl"
          style={{
            background: "linear-gradient(135deg, #FFD700, #FF69B4)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Spin & Win
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm font-body text-muted-foreground hidden sm:block">
            {username}
          </span>
          <button
            type="button"
            data-ocid="game.logout.button"
            onClick={clear}
            className="flex items-center gap-1 text-sm font-body px-3 py-1.5 rounded-lg transition-colors hover:bg-secondary text-muted-foreground hover:text-foreground"
          >
            <LogOut size={15} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center px-4 py-6 gap-6 max-w-lg mx-auto w-full">
        <div
          data-ocid="game.score.card"
          className="w-full rounded-2xl p-5 text-center"
          style={{
            background: "oklch(0.18 0.04 285)",
            border: "1px solid oklch(0.30 0.08 285)",
            boxShadow: "0 4px 24px oklch(0.10 0.04 285 / 0.6)",
          }}
        >
          <p className="text-xs font-body uppercase tracking-widest text-muted-foreground mb-1">
            Your Balance
          </p>
          <div
            ref={scoreRef}
            className="flex items-center justify-center gap-2"
          >
            <Star size={20} fill="#FFD700" color="#FFD700" />
            <span
              className="font-display font-black text-4xl"
              style={{
                color: score >= 0 ? "#FFD700" : "#FF4757",
                textShadow:
                  score >= 0
                    ? "0 0 20px rgba(255,215,0,0.5)"
                    : "0 0 20px rgba(255,71,87,0.5)",
              }}
            >
              {profileLoading
                ? "..."
                : score >= 0
                  ? `+${score.toFixed(2)}`
                  : score.toFixed(2)}
            </span>
            <Star size={20} fill="#FFD700" color="#FFD700" />
          </div>
          <p className="text-xs text-muted-foreground mt-1 font-body">
            {username}
          </p>
        </div>

        <AnimatePresence>
          {resultMessage && (
            <motion.div
              data-ocid="game.result.toast"
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="w-full rounded-2xl px-6 py-4 text-center font-display font-black text-xl"
              style={{
                background: resultPositive
                  ? "linear-gradient(135deg, oklch(0.35 0.15 145), oklch(0.25 0.10 145))"
                  : "linear-gradient(135deg, oklch(0.35 0.15 25), oklch(0.25 0.10 25))",
                border: `1px solid ${resultPositive ? "#2ED573" : "#FF4757"}`,
                color: resultPositive ? "#2ED573" : "#FF4757",
                boxShadow: `0 4px 24px ${resultPositive ? "rgba(46,213,115,0.3)" : "rgba(255,71,87,0.3)"}`,
              }}
            >
              {resultMessage}
            </motion.div>
          )}
        </AnimatePresence>

        <SpinWheel
          onSpinEnd={handleSpinEnd}
          isSpinning={isSpinning}
          setIsSpinning={setIsSpinning}
        />

        <div
          className="w-full rounded-2xl p-4"
          style={{
            background: "oklch(0.15 0.025 285)",
            border: "1px solid oklch(0.25 0.04 285)",
          }}
        >
          <SpinHistory history={history} isLoading={historyLoading} />
        </div>
      </main>

      <footer className="text-center py-4 text-xs text-muted-foreground font-body">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground transition-colors"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
