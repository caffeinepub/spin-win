import type { SpinResult } from "../backend.d";

const VALUE_COLORS: Record<string, string> = {
  "1": "#2ED573",
  "0.75": "#2ED573",
  "0.5": "#2ED573",
  "0.25": "#2ED573",
  "-1": "#FF4757",
  "-0.75": "#FF4757",
  "-0.5": "#FF4757",
  "-0.25": "#FF4757",
};

function formatValue(v: number): string {
  return v >= 0 ? `+${v}` : `${v}`;
}

function formatTime(ts: bigint): string {
  const ms = Number(ts / 1_000_000n);
  const d = new Date(ms);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

interface Props {
  history: SpinResult[];
  isLoading: boolean;
}

const OCID_MAP = [
  "game.history.item.1",
  "game.history.item.2",
  "game.history.item.3",
  "game.history.item.4",
  "game.history.item.5",
  "game.history.item.6",
  "game.history.item.7",
  "game.history.item.8",
  "game.history.item.9",
  "game.history.item.10",
];

export default function SpinHistory({ history, isLoading }: Props) {
  return (
    <div className="w-full">
      <h3 className="font-display font-bold text-lg mb-3 text-foreground opacity-80 uppercase tracking-wider">
        Recent Spins
      </h3>

      {isLoading && (
        <div
          data-ocid="game.history.loading_state"
          className="text-center text-muted-foreground py-4"
        >
          Loading history...
        </div>
      )}

      {!isLoading && history.length === 0 && (
        <div
          data-ocid="game.history.empty_state"
          className="text-center text-muted-foreground py-6 rounded-xl border border-border"
        >
          No spins yet — give it a whirl! 🎡
        </div>
      )}

      {!isLoading && history.length > 0 && (
        <ul data-ocid="game.history.list" className="space-y-2">
          {history.map((spin, idx) => {
            const val = spin.value;
            const color =
              VALUE_COLORS[String(val)] ?? (val >= 0 ? "#2ED573" : "#FF4757");
            const label = formatValue(val);
            const ocid = OCID_MAP[idx] ?? `game.history.item.${idx + 1}`;
            return (
              <li
                key={String(spin.timestamp)}
                data-ocid={ocid}
                className="flex items-center justify-between px-4 py-3 rounded-xl"
                style={{ background: "oklch(0.18 0.03 285)" }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ background: color, boxShadow: `0 0 8px ${color}` }}
                  />
                  <span
                    className="font-display font-bold text-base"
                    style={{ color }}
                  >
                    {label} pts
                  </span>
                </div>
                <span className="text-sm text-muted-foreground">
                  {formatTime(spin.timestamp)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
