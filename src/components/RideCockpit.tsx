import {
  Flame,
  Gauge,
  Heart,
  Layers,
  Navigation,
  Pause,
  Play,
  Square,
} from "lucide-react";
import {
  POWER_ZONES,
  computePowerZone,
  formatDuration,
  zoneWattBounds,
} from "../lib/bikePhysics";
import type { RiderProfile } from "../lib/profiles";
import { getActiveBlock, type StructuredWorkout } from "../lib/workouts";

interface RideCockpitProps {
  activeRider: RiderProfile;
  workout: StructuredWorkout | null;
  elapsedSec: number;
  paused: boolean;
  cadence: number;
  resistance: number;
  watts: number;
  heartRate: number;
  totalKj: number;
  distanceMi: number;
  speedMph: number;
  powerSamples: number[];
  onTogglePause: () => void;
  onOpenOverlay: () => void;
  onEndRide: () => void;
}

export function RideCockpit({
  activeRider,
  workout,
  elapsedSec,
  paused,
  cadence,
  resistance,
  watts,
  heartRate,
  totalKj,
  distanceMi,
  speedMph,
  powerSamples,
  onTogglePause,
  onOpenOverlay,
  onEndRide,
}: RideCockpitProps) {
  const zone = computePowerZone(watts, activeRider.ftp);
  const blockState = workout ? getActiveBlock(workout, elapsedSec) : null;
  const targetZone = blockState
    ? POWER_ZONES[blockState.block.targetZone - 1]
    : null;
  const targetBounds = blockState
    ? zoneWattBounds(blockState.block.targetZone, activeRider.ftp)
    : null;

  // Build scrolling SVG timeline
  const windowSize = 60;
  const visible = powerSamples.slice(-windowSize);
  const maxWattScale = Math.max(activeRider.ftp * 1.45, ...visible, 180);
  const svgW = 900;
  const svgH = 190;
  const toY = (w: number) => svgH - 12 - (Math.min(maxWattScale, w) / maxWattScale) * (svgH - 28);

  const linePoints = visible.map((w, i) => {
    const x =
      visible.length <= 1
        ? svgW
        : (i / (windowSize - 1)) * svgW +
          (visible.length < windowSize
            ? ((windowSize - visible.length) / (windowSize - 1)) * svgW
            : 0);
    return `${x.toFixed(1)},${toY(w).toFixed(1)}`;
  });

  const areaPath =
    linePoints.length > 1
      ? `M ${linePoints[0].split(",")[0]},${svgH} L ${linePoints.join(" L ")} L ${linePoints[linePoints.length - 1].split(",")[0]},${svgH} Z`
      : "";

  // Horizontal live zone cursor (0..160% FTP mapped to 0..100%)
  const pctFtp = (watts / Math.max(50, activeRider.ftp)) * 100;
  const cursorPct = Math.max(1, Math.min(99, (pctFtp / 160) * 100));

  return (
    <div className="flex h-full flex-col justify-between gap-3 px-6 py-4">
      {/* Top Ride Controls */}
      <div className="flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-4">
          <div className="liquid-glass-pill flex items-center gap-2 rounded-full px-4 py-2">
            <span
              className={`h-2 w-2 rounded-full ${paused ? "bg-[#ffd60a]" : "animate-soft-pulse bg-[#30d158]"}`}
            />
            <span className="text-[20px] font-bold tracking-[-0.02em] text-white tabular-nums">
              {formatDuration(elapsedSec)}
            </span>
          </div>
          <div>
            <div className="text-[14px] font-semibold text-white">
              {workout ? workout.title : "Just Ride"}
            </div>
            <div className="text-[11px] text-[var(--os-secondary)]">
              {paused ? "Paused · Press Space to resume" : `Live ride · ${activeRider.name}`}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenOverlay}
            className="apple-btn-glass gap-2 px-4 py-2 text-[12px] font-semibold"
          >
            <Layers className="h-3.5 w-3.5 text-white/85" />
            Watch &amp; Ride
          </button>

          <button
            onClick={onTogglePause}
            className="apple-btn-glass gap-2 px-4 py-2 text-[12px] font-semibold"
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {paused ? "Resume" : "Pause"}
          </button>

          <button
            onClick={onEndRide}
            className="apple-btn-destructive gap-2 px-4 py-2 text-[12px] font-semibold"
          >
            <Square className="h-3 w-3" fill="currentColor" />
            End Ride
          </button>
        </div>
      </div>

      {/* Center: Interval Cue (if structured workout) + Live Power Timeline */}
      <div className="flex flex-1 flex-col justify-center gap-3 min-h-0">
        {blockState && targetZone && targetBounds && (
          <div
            className="flex items-center justify-between gap-4 rounded-[18px] border px-5 py-3 shrink-0"
            style={{
              backgroundColor: targetZone.softBg,
              borderColor: `${targetZone.color}44`,
            }}
          >
            <div className="flex items-center gap-3.5">
              <span
                className="rounded-xl px-3 py-1.5 text-[14px] font-black text-black tabular-nums"
                style={{ backgroundColor: targetZone.color }}
              >
                {targetZone.short}
              </span>
              <div>
                <div className="text-[14px] font-bold text-white">
                  {blockState.block.label}{" "}
                  <span className="font-normal text-white/70">
                    ({blockState.index + 1}/{blockState.totalBlocks})
                  </span>
                </div>
                <div className="text-[12px] text-white/80 tabular-nums">
                  Target {targetBounds.max ? `${targetBounds.min}–${targetBounds.max}W` : `${targetBounds.min}+W`} ·{" "}
                  Cadence {blockState.block.targetCadence[0]}–{blockState.block.targetCadence[1]} ·{" "}
                  Res {blockState.block.targetResistance[0]}–{blockState.block.targetResistance[1]}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-5 shrink-0 tabular-nums">
              {blockState.nextBlock && (
                <div className="hidden sm:block text-right">
                  <div className="text-[10px] uppercase tracking-wider text-white/55">
                    Next Up
                  </div>
                  <div className="text-[12px] font-semibold text-white/90">
                    {blockState.nextBlock.label} (Z{blockState.nextBlock.targetZone})
                  </div>
                </div>
              )}
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-wider text-white/55">
                  Interval Left
                </div>
                <div className="text-[22px] font-bold text-white leading-none mt-0.5">
                  {formatDuration(blockState.remainingInBlock)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Live Power Zone Graph */}
        <div className="liquid-glass relative flex flex-1 flex-col justify-between overflow-hidden rounded-[24px] p-4 min-h-[150px]">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold uppercase tracking-wider text-[#a1a1aa]">
              Live Power Output
            </span>
            <span className="font-semibold tabular-nums" style={{ color: zone.color }}>
              {zone.short} · {zone.name} ({Math.round(pctFtp)}% FTP)
            </span>
          </div>

          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            preserveAspectRatio="none"
            className="h-full w-full flex-1 mt-1"
          >
            <defs>
              <linearGradient id="powerAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={zone.color} stopOpacity="0.34" />
                <stop offset="100%" stopColor={zone.color} stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Target zone band during structured workout */}
            {targetBounds && targetZone && (
              <rect
                x={0}
                width={svgW}
                y={toY(targetBounds.max ?? maxWattScale)}
                height={Math.max(
                  6,
                  toY(targetBounds.min) - toY(targetBounds.max ?? maxWattScale)
                )}
                fill={targetZone.color}
                opacity="0.12"
              />
            )}

            {/* FTP Reference line */}
            <line
              x1={0}
              x2={svgW}
              y1={toY(activeRider.ftp)}
              y2={toY(activeRider.ftp)}
              stroke="rgba(255,255,255,0.16)"
              strokeDasharray="6 6"
              strokeWidth="1.2"
            />
            <text
              x={svgW - 6}
              y={toY(activeRider.ftp) - 6}
              textAnchor="end"
              fill="rgba(255,255,255,0.45)"
              fontSize="11"
              fontWeight="600"
            >
              FTP {activeRider.ftp}W
            </text>

            {areaPath && <path d={areaPath} fill="url(#powerAreaGrad)" />}
            {linePoints.length > 1 && (
              <polyline
                fill="none"
                stroke={zone.color}
                strokeWidth="3.2"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={linePoints.join(" ")}
              />
            )}
          </svg>

          {/* 7-Zone Horizontal Meter */}
          <div className="relative mt-2 h-3.5 w-full overflow-hidden rounded-full bg-white/[0.06] flex">
            {POWER_ZONES.map((z) => {
              const span =
                z.zone === 1
                  ? 55
                  : z.zone === 2
                    ? 20
                    : z.zone === 3
                      ? 15
                      : z.zone === 4
                        ? 15
                        : z.zone === 5
                          ? 15
                          : z.zone === 6
                            ? 30
                            : 10;
              return (
                <div
                  key={z.zone}
                  className="flex h-full items-center justify-center text-[9px] font-bold text-black/80"
                  style={{
                    width: `${(span / 160) * 100}%`,
                    backgroundColor: z.color,
                    opacity: z.zone === zone.zone ? 1 : 0.32,
                  }}
                >
                  {z.short}
                </div>
              );
            })}
            <div
              className="absolute top-0 bottom-0 w-1 -translate-x-1/2 rounded-full bg-white shadow-[0_0_8px_#fff] transition-all duration-150"
              style={{ left: `${cursorPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom 3 Giant Balanced Metrics + Thin Centered Footnote Pill */}
      <div className="space-y-2.5 shrink-0">
        <div className="grid grid-cols-3 gap-4">
          {/* Cadence */}
          <div className="liquid-glass flex flex-col items-center justify-center rounded-[26px] py-3.5 px-4">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--os-secondary)]">
              Cadence
            </span>
            <span className="mt-0.5 text-[48px] font-bold leading-none tracking-[-0.04em] text-white tabular-nums">
              {cadence}
            </span>
            <span className="mt-1 text-[11px] font-semibold text-white/60">RPM</span>
          </div>

          {/* Output (Center Hero) */}
          <div
            className="liquid-glass flex flex-col items-center justify-center rounded-[26px] py-3.5 px-4 transition-colors duration-200"
            style={{
              background: `linear-gradient(155deg, ${zone.softBg} 0%, rgba(255,255,255,0.06) 100%)`,
              borderColor: `${zone.color}55`,
              boxShadow: `inset 0 1px 0 rgba(255,255,255,0.38), 0 16px 40px ${zone.color}20`,
            }}
          >
            <span className="text-[10px] font-semibold uppercase tracking-widest text-white/80">
              Output
            </span>
            <span className="mt-0.5 text-[54px] font-bold leading-none tracking-[-0.04em] text-white tabular-nums">
              {watts}
            </span>
            <span
              className="mt-1 inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-bold text-black"
              style={{ backgroundColor: zone.color }}
            >
              {zone.short} · WATTS
            </span>
          </div>

          {/* Resistance */}
          <div className="liquid-glass flex flex-col items-center justify-center rounded-[26px] py-3.5 px-4">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--os-secondary)]">
              Resistance
            </span>
            <span className="mt-0.5 text-[48px] font-bold leading-none tracking-[-0.04em] text-white tabular-nums">
              {resistance}
            </span>
            <span className="mt-1 text-[11px] font-semibold text-white/60">%</span>
          </div>
        </div>

        <div className="flex justify-center">
          <div className="liquid-glass-pill inline-flex items-center gap-4 rounded-full px-5 py-1.5 text-[12px] font-semibold text-white/85 tabular-nums whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5">
              <Flame className="h-3.5 w-3.5 text-white/65" />
              {Math.round(totalKj)} kJ
            </span>
            <span className="text-white/25">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Heart className="h-3.5 w-3.5 text-[#ff375f]" fill="#ff375f" />
              {heartRate} bpm
            </span>
            <span className="text-white/25">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Navigation className="h-3.5 w-3.5 text-white/65" />
              {distanceMi.toFixed(1)} mi
            </span>
            <span className="text-white/25">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Gauge className="h-3.5 w-3.5 text-white/65" />
              {speedMph.toFixed(1)} mph
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
