import { X } from "lucide-react";
import { POWER_ZONES } from "../lib/bikePhysics";
import type { RiderProfile } from "../lib/profiles";
import { WORKOUTS, type StructuredWorkout } from "../lib/workouts";

interface WorkoutsSheetProps {
  activeRider: RiderProfile;
  onSelectWorkout: (workout: StructuredWorkout) => void;
  onClose: () => void;
}

export function WorkoutsSheet({
  activeRider,
  onSelectWorkout,
  onClose,
}: WorkoutsSheetProps) {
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

        <div>
          <h2 className="text-[22px] font-bold tracking-[-0.025em] text-white">
            Power Zone Workouts
          </h2>
          <p className="mt-0.5 text-[12px] text-[var(--os-secondary)] tabular-nums">
            Targets scaled automatically to {activeRider.name}&apos;s {activeRider.ftp}W FTP
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3.5">
          {WORKOUTS.map((w) => (
            <button
              key={w.id}
              onClick={() => onSelectWorkout(w)}
              className="liquid-glass-card group flex flex-col justify-between rounded-[22px] p-5 text-left"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-white/[0.12] px-2.5 py-0.5 text-[11px] font-semibold text-white tabular-nums whitespace-nowrap">
                    {Math.round(w.durationSec / 60)} min
                  </span>
                  <span className="text-[11px] font-semibold text-[var(--os-secondary)] whitespace-nowrap">
                    {w.focus}
                  </span>
                </div>
                <div className="mt-3 text-[16px] font-bold text-white">{w.title}</div>
                <div className="mt-0.5 text-[12px] text-[var(--os-secondary)]">{w.subtitle}</div>
              </div>

              <div className="mt-4 flex h-9 items-end gap-[3px]">
                {w.blocks.map((b, i) => {
                  const zone = POWER_ZONES[b.targetZone - 1];
                  const widthPct = (b.durationSec / w.durationSec) * 100;
                  const heightPct = 24 + b.targetZone * 11;
                  return (
                    <div
                      key={i}
                      className="rounded-t-[4px] opacity-85 transition-opacity group-hover:opacity-100"
                      style={{
                        width: `${widthPct}%`,
                        height: `${heightPct}%`,
                        backgroundColor: zone.color,
                      }}
                    />
                  );
                })}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
