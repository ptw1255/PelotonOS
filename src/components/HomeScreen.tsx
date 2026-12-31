import {
  ArrowRight,
  Bluetooth,
  Clock,
  Flame,
  Music2,
  Play,
  Tv,
  Youtube,
} from "lucide-react";
import type { AppleTvAccount } from "./AppleTvSignInModal";
import type { RiderProfile, SavedRide } from "../lib/profiles";
import type { MediaAppId } from "../lib/workouts";

interface HomeScreenProps {
  activeRider: RiderProfile;
  rides: SavedRide[];
  appleTvAccount: AppleTvAccount | null;
  ftmsBroadcasting: boolean;
  appleWatchConnected: boolean;
  rideActive: boolean;
  onStartJustRide: () => void;
  onOpenWorkouts: () => void;
  onOpenHistory: () => void;
  onOpenMedia: (app: MediaAppId) => void;
  onOpenBridge: () => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function MiniRing({ pct, color }: { pct: number; color: string }) {
  const r = 7;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, pct)) / 100) * c;
  return (
    <svg viewBox="0 0 18 18" className="h-[18px] w-[18px] -rotate-90 shrink-0">
      <circle cx="9" cy="9" r={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="2.5" />
      <circle
        cx="9"
        cy="9"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
      />
    </svg>
  );
}

export function HomeScreen({
  activeRider,
  rides,
  appleTvAccount,
  ftmsBroadcasting,
  appleWatchConnected,
  rideActive,
  onStartJustRide,
  onOpenWorkouts,
  onOpenHistory,
  onOpenMedia,
  onOpenBridge,
}: HomeScreenProps) {
  const weekCutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weekMinutes = Math.round(
    rides
      .filter((r) => r.riderId === activeRider.id && new Date(r.dateIso).getTime() >= weekCutoff)
      .reduce((acc, r) => acc + r.durationSec, 0) / 60
  );
  const goalPct = Math.min(100, Math.round((weekMinutes / Math.max(1, activeRider.weeklyGoalMinutes)) * 100));

  return (
    <div className="relative z-10 flex h-full flex-col justify-between px-10 pb-6 pt-4">
      {/* Layer 1: Calm Greeting + Single Subtle Weekly Pill */}
      <div className="flex flex-col items-center text-center gap-3 pt-2">
        <h1 className="glass-text-shadow text-[38px] font-bold tracking-[-0.035em] text-white leading-none">
          {getGreeting()}, {activeRider.name}
        </h1>
        <button
          onClick={onOpenHistory}
          className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[12px] font-medium text-white/85 transition hover:brightness-110 tabular-nums whitespace-nowrap"
        >
          <MiniRing pct={goalPct} color={activeRider.accentColor} />
          {weekMinutes} / {activeRider.weeklyGoalMinutes} min this week
        </button>
      </div>

      {/* Layer 2: 3 Spacious Hero Actions */}
      <div className="grid grid-cols-3 gap-6 my-auto py-4">
        {/* Hero 1: Ride */}
        <div
          onClick={onStartJustRide}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") onStartJustRide();
          }}
          className="liquid-glass-card group flex h-[238px] cursor-pointer flex-col justify-between rounded-[30px] p-7 text-left"
        >
          <div className="flex items-start justify-between">
            <div className="apple-btn-prominent flex h-14 w-14 items-center justify-center rounded-full">
              <Play className="h-6 w-6 translate-x-0.5" fill="currentColor" />
            </div>
            <span className="rounded-full border border-white/15 bg-white/[0.12] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/90 whitespace-nowrap">
              {activeRider.ftp}W FTP
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <div className="text-[28px] font-bold tracking-[-0.03em] text-white leading-tight">
                Ride
              </div>
              <div className="mt-1 text-[13px] text-white/70">
                {rideActive ? "Resume active ride" : "Start an open ride"}
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenWorkouts();
              }}
              className="apple-btn-glass gap-1.5 px-3.5 py-1.5 text-[11px] font-semibold"
            >
              Workouts <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Hero 2: Watch (Apple TV+ featured) */}
        <button
          onClick={() => onOpenMedia("appletv")}
          className="liquid-glass-card group flex h-[238px] flex-col justify-between rounded-[30px] p-7 text-left"
        >
          <div className="flex items-start justify-between w-full">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/32 bg-white/[0.16] shadow-inner">
              <Tv className="h-6 w-6 text-white" />
            </div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-semibold whitespace-nowrap"
              style={{
                borderColor: appleTvAccount ? "rgba(48,209,88,0.28)" : "rgba(255,255,255,0.16)",
                backgroundColor: appleTvAccount ? "rgba(48,209,88,0.16)" : "rgba(255,255,255,0.10)",
                color: appleTvAccount ? "#f5f5f7" : "rgba(245,245,247,0.85)",
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: appleTvAccount ? "#30d158" : "rgba(255,255,255,0.52)" }}
              />
              {appleTvAccount ? "Signed In" : "Sign In"}
            </span>
          </div>

          <div className="space-y-1">
            <div className="text-[28px] font-bold tracking-[-0.03em] text-white leading-tight">
              Watch
            </div>
            <div className="text-[13px] text-white/70 truncate">
              {appleTvAccount ? "Apple TV+ with live glass overlay" : "Apple TV+ & streaming"}
            </div>
          </div>
        </button>

        {/* Hero 3: Connect (BLE FTMS Bridge) */}
        <button
          onClick={onOpenBridge}
          className="liquid-glass-card group flex h-[238px] flex-col justify-between rounded-[30px] p-7 text-left"
        >
          <div className="flex items-start justify-between w-full">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-white/[0.15] shadow-inner">
              <Bluetooth className="h-6 w-6 text-white" />
            </div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-semibold whitespace-nowrap"
              style={{
                borderColor: ftmsBroadcasting ? "rgba(48,209,88,0.28)" : "rgba(255,255,255,0.14)",
                backgroundColor: ftmsBroadcasting ? "rgba(48,209,88,0.16)" : "rgba(255,255,255,0.10)",
                color: ftmsBroadcasting ? "#f5f5f7" : "rgba(245,245,247,0.72)",
              }}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${ftmsBroadcasting ? "animate-soft-pulse bg-[#30d158]" : "bg-white/40"}`}
              />
              {ftmsBroadcasting && appleWatchConnected ? "Watch · Health" : ftmsBroadcasting ? "FTMS Live" : "Off"}
            </span>
          </div>

          <div className="space-y-1">
            <div className="text-[28px] font-bold tracking-[-0.03em] text-white leading-tight">
              Connect
            </div>
            <div className="text-[13px] text-white/70">
              Apple Watch, Health &amp; Zwift
            </div>
          </div>
        </button>
      </div>

      {/* Layer 3: Centered Floating Monochrome Liquid Glass Dock */}
      <div className="flex justify-center">
        <nav className="liquid-glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-2">
          <button
            onClick={() => onOpenMedia("appletv")}
            className="apple-btn-dock gap-2 px-4 py-2 text-[12px] font-semibold"
          >
            <Tv className="h-4 w-4 text-white/90" />
            Apple TV+
          </button>
          <button
            onClick={() => onOpenMedia("youtube")}
            className="apple-btn-dock gap-2 px-4 py-2 text-[12px] font-semibold"
          >
            <Youtube className="h-4 w-4 text-white/85" />
            YouTube
          </button>
          <button
            onClick={() => onOpenMedia("netflix")}
            className="apple-btn-dock gap-2 px-4 py-2 text-[12px] font-semibold"
          >
            <Tv className="h-4 w-4 text-white/85" />
            Netflix
          </button>
          <button
            onClick={() => onOpenMedia("spotify")}
            className="apple-btn-dock gap-2 px-4 py-2 text-[12px] font-semibold"
          >
            <Music2 className="h-4 w-4 text-white/85" />
            Spotify
          </button>

          <div className="mx-1.5 h-5 w-px bg-white/[0.16]" />

          <button
            onClick={onOpenWorkouts}
            className="apple-btn-dock gap-2 px-4 py-2 text-[12px] font-semibold"
          >
            <Flame className="h-4 w-4 text-white/85" />
            Workouts
          </button>
          <button
            onClick={onOpenHistory}
            className="apple-btn-dock gap-2 px-4 py-2 text-[12px] font-semibold"
          >
            <Clock className="h-4 w-4 text-white/85" />
            History
          </button>
        </nav>
      </div>
    </div>
  );
}
