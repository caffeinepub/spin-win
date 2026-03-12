import { useCallback, useRef, useState } from "react";

const SEGMENTS = [
  { value: 1, color: "#FF4757", label: "+1" },
  { value: 0.75, color: "#FF6B35", label: "+0.75" },
  { value: 0.5, color: "#FFD700", label: "+0.50" },
  { value: 0.25, color: "#2ED573", label: "+0.25" },
  { value: -1, color: "#1E90FF", label: "-1" },
  { value: -0.75, color: "#A855F7", label: "-0.75" },
  { value: -0.5, color: "#FF69B4", label: "-0.50" },
  { value: -0.25, color: "#00CED1", label: "-0.25" },
];

const NUM_SEGMENTS = SEGMENTS.length;
const SEGMENT_ANGLE = 360 / NUM_SEGMENTS;
const RADIUS = 140;
const CENTER = 150;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function segmentPath(index: number): string {
  const startAngle = index * SEGMENT_ANGLE;
  const endAngle = startAngle + SEGMENT_ANGLE;
  const start = polarToCartesian(CENTER, CENTER, RADIUS, startAngle);
  const end = polarToCartesian(CENTER, CENTER, RADIUS, endAngle);
  const largeArc = SEGMENT_ANGLE > 180 ? 1 : 0;
  return [
    `M ${CENTER} ${CENTER}`,
    `L ${start.x} ${start.y}`,
    `A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${end.x} ${end.y}`,
    "Z",
  ].join(" ");
}

interface SpinWheelProps {
  onSpinEnd: (value: number, segmentIndex: number) => void;
  isSpinning: boolean;
  setIsSpinning: (v: boolean) => void;
}

export default function SpinWheel({
  onSpinEnd,
  isSpinning,
  setIsSpinning,
}: SpinWheelProps) {
  const [rotation, setRotation] = useState(0);
  const currentRotationRef = useRef(0);
  const wheelRef = useRef<SVGSVGElement>(null);

  const spin = useCallback(() => {
    if (isSpinning) return;

    const winningIndex = Math.floor(Math.random() * NUM_SEGMENTS);
    const fullRotations = (5 + Math.floor(Math.random() * 6)) * 360;
    const landingOffset = (winningIndex + 0.5) * SEGMENT_ANGLE;
    const newRotation =
      currentRotationRef.current +
      fullRotations +
      landingOffset -
      (currentRotationRef.current % 360);

    // Apply rotation first without transition, then enable transition on next frame
    // to avoid React batching the transition + transform change into one render
    // which causes browsers to skip the animation.
    const el = wheelRef.current;
    if (el) {
      el.style.transition = "none";
      // Force a reflow so the browser registers the "none" transition
      void el.getBoundingClientRect();
      el.style.transition = "transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)";
    }

    setIsSpinning(true);
    setRotation(newRotation);
    currentRotationRef.current = newRotation;

    setTimeout(() => {
      setIsSpinning(false);
      onSpinEnd(SEGMENTS[winningIndex].value, winningIndex);
    }, 4200);
  }, [isSpinning, onSpinEnd, setIsSpinning]);

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Pointer arrow */}
      <div className="relative z-10" style={{ marginBottom: "-12px" }}>
        <svg
          width="30"
          height="36"
          viewBox="0 0 30 36"
          role="img"
          aria-label="Wheel pointer"
        >
          <title>Wheel pointer</title>
          <polygon
            points="15,36 2,0 28,0"
            fill="#FFD700"
            stroke="#fff"
            strokeWidth="2"
            style={{ filter: "drop-shadow(0 2px 6px rgba(255,215,0,0.8))" }}
          />
        </svg>
      </div>

      {/* Wheel */}
      <div className="wheel-glow relative">
        <svg
          ref={wheelRef}
          width="300"
          height="300"
          viewBox="0 0 300 300"
          role="img"
          aria-label="Spin wheel"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: "transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)",
            willChange: "transform",
          }}
        >
          <title>Spin wheel</title>
          {SEGMENTS.map((seg, i) => {
            const midAngle = i * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
            const labelPos = polarToCartesian(
              CENTER,
              CENTER,
              RADIUS * 0.68,
              midAngle,
            );
            return (
              <g key={seg.value}>
                <path
                  d={segmentPath(i)}
                  fill={seg.color}
                  stroke="#1a0a2e"
                  strokeWidth="2"
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="white"
                  fontSize="13"
                  fontWeight="800"
                  fontFamily="Bricolage Grotesque, sans-serif"
                >
                  {seg.label}
                </text>
              </g>
            );
          })}
          <circle
            cx={CENTER}
            cy={CENTER}
            r="20"
            fill="#1a0a2e"
            stroke="#FFD700"
            strokeWidth="3"
          />
          <circle cx={CENTER} cy={CENTER} r="8" fill="#FFD700" />
        </svg>
      </div>

      {/* Spin Button */}
      <button
        type="button"
        data-ocid="game.spin.primary_button"
        onClick={spin}
        disabled={isSpinning}
        className={[
          "mt-2 px-10 py-4 rounded-full font-display font-black text-2xl uppercase",
          "transition-all duration-150 active:scale-95",
          isSpinning
            ? "bg-muted text-muted-foreground cursor-not-allowed opacity-50"
            : "bg-primary text-primary-foreground spin-btn-ready hover:scale-105",
        ].join(" ")}
        style={{
          letterSpacing: "0.15em",
          boxShadow: isSpinning
            ? "none"
            : "0 4px 30px oklch(0.82 0.18 85 / 0.6)",
        }}
      >
        {isSpinning ? "Spinning..." : "SPIN!"}
      </button>
    </div>
  );
}
