import { Activity, Clock, Flame, X } from "lucide-react";
import { formatDuration } from "../lib/bikePhysics";
import {
  formatRelativeDate,
  type RiderProfile,
  type SavedRide,
} from "../lib/profiles";

interface HistorySheetProps {
  activeRider: RiderProfile;
  rides: SavedRide[];
  onSelectRide: (ride: SavedRide) => void;
  onClose: () => void;
}

function ActivityRing({ pct, color }: { pct: number; color: string }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, pct)) / 100) * c;
  return (
    <svg viewBox="0 0 112 112" className="h-[112px] w-[112px] -rotate-90">
      <circle cx="56" cy="56" r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="10" />
      <circle
        cx="56"
        cy="56"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        style={{ transition: "stroke-dashoffset 0.6s cubic-bezier(0.22,1,0.36,1)" }}
      />
    </svg>
  );
}

export function HistorySheet({
  activeRider,
  rides,
  onSelectRide,
  onClose,
}: HistorySheetProps) {
  const riderRides = rides.filter((r) => r.riderId === activeRider.id);
  const weekCutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weekRides = riderRides.filter((r) => new Date(r.dateIso).getTime() >= weekCutoff);
  const weekMinutes = Math.round(weekRides.reduce((acc, r) => acc + r.durationSec, 0) / 60);
  const weekKj = weekRides.reduce((acc, r) => acc + r.totalKj, 0);
  const goalPct = Math.min(100, Math.round((weekMinutes / Math.max(1, activeRider.weeklyGoalMinutes)) * 100));

  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/58 backdrop-blur-xl p-6 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="liquid-glass relative w-full max-w-[740px] rounded-[28px] p-6 cursor-default"
      >
        <button
          onClick={onClose}
          className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.1] text-white/80 hover:bg-white/[0.2]"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="text-[22px] font-bold tracking-[-0.025em] text-white">
          {activeRider.name}&apos;s Activity
        </h2>

        <div className="mt-5 grid grid-cols-12 gap-5">
          {/* Left: Activity Ring */}
          <div className="col-span-5 flex flex-col items-center justify-center rounded-[22px] border border-white/[0.1] bg-black/22 p-6 text-center">
            <div className="relative flex items-center justify-center">
              <ActivityRing pct={goalPct} color={activeRider.accentColor} />
              <div className="absolute">
                <div className="text-[22px] font-bold text-white tabular-nums">{goalPct}%</div>
              </div>
            </div>
            <div className="mt-4 text-[18px] font-bold text-white tabular-nums">
              {weekMinutes} / {activeRider.weeklyGoalMinutes} min
            </div>
            <div className="mt-1 text-[11px] text-[var(--os-secondary)]">This week&apos;s goal</div>
            <div className="mt-4 flex items-center gap-4 text-[12px] text-white/85 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-[#30d158]" /> {weekRides.length} rides
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5 text-[#ff9f0a]" /> {weekKj} kJ
              </span>
            </div>
          </div>

          {/* Right: Recent Rides */}
          <div className="col-span-7 flex flex-col gap-1.5 max-h-[300px] overflow-y-auto no-scrollbar">
            {riderRides.map((ride) => (
              <button
                key={ride.id}
                onClick={() => onSelectRide(ride)}
                className="flex items-center justify-between gap-3 rounded-[16px] border border-white/[0.06] bg-white/[0.04] px-4 py-3 text-left transition hover:bg-white/[0.1]"
              >
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-white truncate">{ride.title}</div>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[var(--os-secondary)] tabular-nums">
                    <span>{formatRelativeDate(ride.dateIso)}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDuration(ride.durationSec)}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0 tabular-nums">
                  <div className="text-[14px] font-bold text-white whitespace-nowrap">
                    {ride.totalKj} kJ
                  </div>
                  <div className="text-[11px] text-[var(--os-secondary)] whitespace-nowrap">
                    {ride.avgWatts}W avg
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
