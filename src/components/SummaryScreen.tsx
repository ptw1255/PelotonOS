import {
  CheckCircle2,
  Download,
  Heart,
  Home,
  Share2,
} from "lucide-react";
import { POWER_ZONES, formatDuration } from "../lib/bikePhysics";
import {
  formatRelativeDate,
  type RiderProfile,
  type SavedRide,
} from "../lib/profiles";

interface SummaryScreenProps {
  ride: SavedRide;
  rider: RiderProfile;
  appleWatchConnected: boolean;
  ftmsBroadcasting: boolean;
  onSyncStrava: () => void;
  onExportFit: () => void;
  onDone: () => void;
}

export function SummaryScreen({
  ride,
  rider,
  appleWatchConnected,
  ftmsBroadcasting,
  onSyncStrava,
  onExportFit,
  onDone,
}: SummaryScreenProps) {
  const maxSample = Math.max(rider.ftp * 1.3, ...ride.powerSamples, 150);
  const svgW = 540;
  const svgH = 140;
  const pts = ride.powerSamples.map((w, i) => {
    const x =
      ride.powerSamples.length <= 1
        ? svgW / 2
        : (i / (ride.powerSamples.length - 1)) * svgW;
    const y = svgH - 12 - (w / maxSample) * (svgH - 24);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const totalZoneSec = Math.max(
    1,
    ride.zoneSeconds.reduce((a, b) => a + b, 0)
  );

  const stats = [
    { label: "Total Output", value: `${ride.totalKj} kJ` },
    { label: "Duration", value: formatDuration(ride.durationSec) },
    { label: "Avg Watts", value: `${ride.avgWatts} W` },
    { label: "Max Watts", value: `${ride.maxWatts} W` },
    { label: "Avg Cadence", value: `${ride.avgCadence} rpm` },
    { label: "Avg Res", value: `${ride.avgResistance}%` },
    { label: "Avg HR", value: `${ride.avgHr} bpm` },
    { label: "Calories", value: `${ride.calories} kcal` },
  ];

  return (
    <div
      onClick={onDone}
      className="flex h-full flex-col gap-4 overflow-y-auto px-6 py-5 no-scrollbar cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center justify-between gap-4 cursor-default"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#30d158]/16 text-[#30d158]">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-[22px] font-bold tracking-[-0.02em] text-white">
                {ride.title}
              </h1>
              {appleWatchConnected && ftmsBroadcasting && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#ff375f]/30 bg-[#ff375f]/14 px-2.5 py-0.5 text-[10px] font-semibold text-white whitespace-nowrap">
                  <Heart className="h-2.5 w-2.5 text-[#ff375f]" fill="#ff375f" />
                  Logged to Apple Health
                </span>
              )}
            </div>
            <p className="text-[12px] text-[#a1a1aa]">
              {rider.name} · {formatRelativeDate(ride.dateIso)} · {ride.distanceMi.toFixed(1)} mi
              {appleWatchConnected && ftmsBroadcasting ? " · via Apple Watch" : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onExportFit}
            className="apple-btn-glass gap-1.5 px-4 py-2 text-[12px] font-semibold"
          >
            <Download className="h-3.5 w-3.5" />
            Export .FIT
          </button>
          <button
            onClick={onSyncStrava}
            className="apple-btn-glass gap-1.5 px-4 py-2 text-[12px] font-semibold"
          >
            <Share2 className="h-3.5 w-3.5" />
            Sync Strava
          </button>
          <button
            onClick={onDone}
            className="apple-btn-prominent gap-1.5 px-5 py-2 text-[12px] font-semibold"
          >
            <Home className="h-3.5 w-3.5" />
            Home
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-3">
        {stats.map((s) => (
          <div
            key={s.label}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass rounded-[20px] px-4 py-3 cursor-default"
          >
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#a1a1aa]">
              {s.label}
            </div>
            <div className="mt-1 text-[22px] font-bold tracking-[-0.02em] text-white tabular-nums">
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Graphs Row */}
      <div className="grid grid-cols-12 gap-4 flex-1 min-h-0">
        {/* Power Curve */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="liquid-glass col-span-7 flex flex-col rounded-[24px] p-4 cursor-default"
        >
          <div className="mb-2 flex items-center justify-between text-[11px]">
            <span className="font-semibold uppercase tracking-wider text-[#a1a1aa]">
              Ride Power Curve
            </span>
            <span className="text-[#71717a] tabular-nums">FTP {rider.ftp}W</span>
          </div>
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            preserveAspectRatio="none"
            className="flex-1 w-full"
          >
            <line
              x1={0}
              x2={svgW}
              y1={svgH - 12 - (rider.ftp / maxSample) * (svgH - 24)}
              y2={svgH - 12 - (rider.ftp / maxSample) * (svgH - 24)}
              stroke="rgba(255,255,255,0.16)"
              strokeDasharray="5 5"
            />
            {pts.length > 1 && (
              <>
                <path
                  d={`M ${pts[0].split(",")[0]},${svgH} L ${pts.join(" L ")} L ${pts[pts.length - 1].split(",")[0]},${svgH} Z`}
                  fill="rgba(10, 132, 255, 0.22)"
                />
                <polyline
                  fill="none"
                  stroke="#0A84FF"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={pts.join(" ")}
                />
              </>
            )}
          </svg>
        </div>

        {/* Time in Power Zones */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="liquid-glass col-span-5 flex flex-col justify-between rounded-[24px] p-4 cursor-default"
        >
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#a1a1aa]">
            Time in Power Zones
          </div>
          <div className="space-y-2 flex-1 flex flex-col justify-center">
            {POWER_ZONES.map((z, idx) => {
              const sec = ride.zoneSeconds[idx] ?? 0;
              const pct = Math.round((sec / totalZoneSec) * 100);
              return (
                <div key={z.zone} className="flex items-center gap-2.5 text-[11px] tabular-nums">
                  <span className="w-6 font-bold" style={{ color: z.color }}>
                    {z.short}
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: z.color }}
                    />
                  </div>
                  <span className="w-10 text-right text-[#d4d4d8]">
                    {formatDuration(sec)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
