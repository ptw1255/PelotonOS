import { EyeOff, Sparkles } from "lucide-react";

interface HardwareSimDockProps {
  resistance: number;
  cadence: number;
  watts: number;
  autoDemo: boolean;
  onResistanceChange: (val: number) => void;
  onCadenceChange: (val: number) => void;
  onToggleAutoDemo: () => void;
  onHide: () => void;
}

export function HardwareSimDock({
  resistance,
  cadence,
  watts,
  autoDemo,
  onResistanceChange,
  onCadenceChange,
  onToggleAutoDemo,
  onHide,
}: HardwareSimDockProps) {
  const resPct = Math.max(0, Math.min(100, resistance));
  const cadPct = Math.max(0, Math.min(100, (cadence / 130) * 100));

  return (
    <div className="liquid-glass-pill mx-auto mt-3.5 flex w-full max-w-[1040px] flex-wrap items-center justify-between gap-4 rounded-full px-5 py-2.5">
      <div className="flex items-center gap-3 flex-1 min-w-[190px]">
        <span className="text-[11px] font-semibold text-white/75 whitespace-nowrap">
          Res
        </span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={resistance}
          onChange={(e) => onResistanceChange(Number(e.target.value))}
          className="velo-slider"
          style={{
            background: `linear-gradient(to right, rgba(255,255,255,0.88) ${resPct}%, rgba(255,255,255,0.20) ${resPct}%)`,
          }}
        />
        <span className="w-10 text-right text-[12px] font-semibold text-white tabular-nums whitespace-nowrap">
          {resistance}%
        </span>
      </div>

      <div className="flex items-center gap-3 flex-1 min-w-[190px]">
        <span className="text-[11px] font-semibold text-white/75 whitespace-nowrap">
          RPM
        </span>
        <input
          type="range"
          min={0}
          max={130}
          step={1}
          value={cadence}
          onChange={(e) => onCadenceChange(Number(e.target.value))}
          className="velo-slider"
          style={{
            background: `linear-gradient(to right, rgba(255,255,255,0.88) ${cadPct}%, rgba(255,255,255,0.20) ${cadPct}%)`,
          }}
        />
        <span className="w-10 text-right text-[12px] font-semibold text-white tabular-nums whitespace-nowrap">
          {cadence}
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span className="rounded-full border border-white/[0.14] bg-white/[0.08] px-3 py-1 text-[11px] font-semibold text-white tabular-nums whitespace-nowrap">
          {watts}W
        </span>
        <button
          onClick={onToggleAutoDemo}
          className={
            autoDemo
              ? "apple-btn-blue gap-1.5 px-3.5 py-1.5 text-[11px] font-semibold"
              : "apple-btn-glass gap-1.5 px-3.5 py-1.5 text-[11px] font-semibold"
          }
        >
          <Sparkles className="h-3 w-3" />
          {autoDemo ? "Demo On" : "Auto-Ride"}
        </button>
        <button
          onClick={onHide}
          className="apple-btn-dock h-7 w-7 p-0"
          title="Hide simulator"
          aria-label="Hide simulator"
        >
          <EyeOff className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
