import { useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Flame,
  Heart,
  Maximize2,
  Minimize2,
  Music2,
  Pause,
  Play,
  Square,
  Tv,
  UserCheck,
  Youtube,
} from "lucide-react";
import type { AppleTvAccount } from "./AppleTvSignInModal";
import {
  POWER_ZONES,
  computePowerZone,
  formatDuration,
} from "../lib/bikePhysics";
import type { RiderProfile } from "../lib/profiles";
import {
  MEDIA_APPS,
  getActiveBlock,
  type MediaAppId,
  type StructuredWorkout,
} from "../lib/workouts";

type OverlayMode = "compact" | "expanded" | "corner";

interface MediaOverlayScreenProps {
  activeApp: MediaAppId;
  activeRider: RiderProfile;
  appleTvAccount: AppleTvAccount | null;
  workout: StructuredWorkout | null;
  elapsedSec: number;
  paused: boolean;
  cadence: number;
  resistance: number;
  watts: number;
  heartRate: number;
  totalKj: number;
  onChangeApp: (app: MediaAppId) => void;
  onOpenAppleTvSignIn: () => void;
  onTogglePause: () => void;
  onReturnToCockpit: () => void;
  onEndRide: () => void;
}

const SIM_MEDIA: Record<
  MediaAppId,
  {
    nowPlaying: string;
    channel: string;
    progressPct: number;
    cards: string[];
    backdrop: string;
  }
> = {
  appletv: {
    nowPlaying: "Severance · S2 E1 · Hello, Ms. Cobel",
    channel: "Apple TV+ · Up Next · 4K Dolby Vision",
    progressPct: 38,
    cards: ["Ted Lasso", "Silo", "Slow Horses", "Formula 1"],
    backdrop:
      "radial-gradient(circle at 62% 28%, rgba(10,132,255,0.28) 0%, rgba(14,22,38,0.88) 48%, #070910 100%)",
  },
  youtube: {
    nowPlaying: "Alpe d'Huez Full Climb · 4K Scenic POV Cycling",
    channel: "SmartTube · Ad-Free Stream",
    progressPct: 44,
    cards: ["Dolomites Morning Ride", "Mallorca Sa Calobra", "Tourmalet Descent"],
    backdrop:
      "radial-gradient(circle at 65% 35%, rgba(255,69,58,0.28) 0%, #141216 48%, #08090c 100%)",
  },
  netflix: {
    nowPlaying: "Tour de France: Unchained · S2 E4",
    channel: "Netflix · Continue Watching",
    progressPct: 62,
    cards: ["Formula 1: Drive to Survive", "Free Solo", "The Last Dance"],
    backdrop:
      "radial-gradient(circle at 30% 35%, rgba(229,9,20,0.32) 0%, #121015 52%, #08090c 100%)",
  },
  spotify: {
    nowPlaying: "High-Cadence Electronic · 128 BPM Mix",
    channel: "Spotify · Ride Playlists",
    progressPct: 31,
    cards: ["Climb Fuel", "Morning Tempo", "Recovery Acoustic"],
    backdrop:
      "radial-gradient(circle at 50% 30%, rgba(48,209,88,0.28) 0%, #0e1612 52%, #080a09 100%)",
  },
};

export function MediaOverlayScreen({
  activeApp,
  activeRider,
  appleTvAccount,
  workout,
  elapsedSec,
  paused,
  cadence,
  resistance,
  watts,
  heartRate,
  totalKj,
  onChangeApp,
  onOpenAppleTvSignIn,
  onTogglePause,
  onReturnToCockpit,
  onEndRide,
}: MediaOverlayScreenProps) {
  const [overlayMode, setOverlayMode] = useState<OverlayMode>("compact");
  const [snapTop, setSnapTop] = useState(false);
  const [mediaPlaying, setMediaPlaying] = useState(true);

  const appDef = MEDIA_APPS.find((a) => a.id === activeApp) ?? MEDIA_APPS[0];
  const sim = SIM_MEDIA[activeApp];
  const zone = computePowerZone(watts, activeRider.ftp);
  const blockState = workout ? getActiveBlock(workout, elapsedSec) : null;
  const pctFtp = Math.min(100, (watts / Math.max(50, activeRider.ftp * 1.4)) * 100);
  const needsAppleSignIn = activeApp === "appletv" && !appleTvAccount;

  return (
    <div
      onClick={() => {
        if (overlayMode === "expanded") {
          setOverlayMode("compact");
        } else if (needsAppleSignIn) {
          onReturnToCockpit();
        }
      }}
      className={`relative flex h-full flex-col overflow-hidden ${
        overlayMode === "expanded" || needsAppleSignIn ? "cursor-pointer" : ""
      }`}
      style={{ background: sim.backdrop }}
    >
      {/* Top Floating App Switcher */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-20 flex items-center justify-between gap-3 px-6 pt-3 cursor-default"
      >
        <div className="liquid-glass-pill inline-flex items-center gap-1 rounded-full p-1">
          {MEDIA_APPS.map((m) => {
            const active = m.id === activeApp;
            return (
              <button
                key={m.id}
                onClick={() => onChangeApp(m.id)}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition whitespace-nowrap"
                style={{
                  backgroundColor: active ? "rgba(255,255,255,0.2)" : "transparent",
                  color: active ? "#fff" : "rgba(235,235,245,0.68)",
                }}
              >
                {m.id === "appletv" && <Tv className="h-3.5 w-3.5" />}
                {m.id === "youtube" && <Youtube className="h-3.5 w-3.5" />}
                {m.id === "netflix" && <Tv className="h-3.5 w-3.5" />}
                {m.id === "spotify" && <Music2 className="h-3.5 w-3.5" />}
                {m.name}
              </button>
            );
          })}
        </div>

        {activeApp === "appletv" ? (
          <button
            onClick={onOpenAppleTvSignIn}
            className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-white/90 transition hover:bg-white/[0.16] whitespace-nowrap"
          >
            <UserCheck className="h-3.5 w-3.5 text-[#30d158]" />
            {appleTvAccount ? appleTvAccount.email : "Sign in to Apple TV"}
          </button>
        ) : (
          <div className="liquid-glass-pill rounded-full px-3 py-1.5 text-[10px] font-medium text-white/75 whitespace-nowrap">
            Simulated {appDef.name} surface
          </div>
        )}
      </div>

      {/* Center Stage */}
      <div className="relative z-10 mx-auto my-auto flex max-w-[680px] flex-col items-center gap-3 px-6 text-center">
        {needsAppleSignIn ? (
          <div
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass rounded-[28px] px-8 py-7 max-w-[460px] space-y-4 cursor-default"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/[0.12]">
              <Tv className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-[20px] font-bold tracking-[-0.02em] text-white">
                Sign in to Apple TV+
              </div>
              <p className="mt-1 text-[12px] text-[var(--os-secondary)] leading-relaxed">
                Approve with your iPhone using a QR code or Passkey to unlock your Up Next queue while you ride.
              </p>
            </div>
            <button
              onClick={onOpenAppleTvSignIn}
              className="apple-btn-prominent px-6 py-2.5 text-[13px] font-semibold"
            >
              Sign in with iPhone
            </button>
          </div>
        ) : (
          <>
            <button
              onClick={(e) => {
                if (overlayMode === "expanded") {
                  e.stopPropagation();
                  setOverlayMode("compact");
                  return;
                }
                setMediaPlaying((p) => !p);
              }}
              className="liquid-glass-pill flex h-16 w-16 items-center justify-center rounded-full text-white transition hover:scale-105"
            >
              {mediaPlaying ? (
                <Pause className="h-6 w-6" />
              ) : (
                <Play className="h-6 w-6 translate-x-0.5" fill="currentColor" />
              )}
            </button>
            <div>
              <div className="text-[24px] font-bold tracking-[-0.025em] text-white">
                {sim.nowPlaying}
              </div>
              <div className="mt-1 text-[12px] text-white/70">
                {sim.channel} · {mediaPlaying ? "Playing" : "Paused"}
              </div>
            </div>
            <div className="mt-1 h-1.5 w-80 overflow-hidden rounded-full bg-white/16">
              <div
                className="h-full rounded-full"
                style={{ width: `${sim.progressPct}%`, backgroundColor: appDef.accent }}
              />
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {sim.cards.map((title) => (
                <span
                  key={title}
                  className="liquid-glass-pill rounded-full px-3.5 py-1 text-[11px] font-medium text-white/85"
                >
                  {title}
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Spacer for bottom floating pill */}
      <div className="h-16" />

      {/* FLOATING LIQUID GLASS METRICS PILL */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`absolute z-30 transition-all duration-300 cursor-default ${
          overlayMode === "corner"
            ? snapTop
              ? "top-16 right-5"
              : "bottom-5 right-5"
            : snapTop
              ? "top-16 left-1/2 -translate-x-1/2"
              : "bottom-5 left-1/2 -translate-x-1/2"
        }`}
      >
        {overlayMode === "corner" && (
          <div
            className="liquid-glass-pill flex items-center gap-2 rounded-full pl-2 pr-2 py-1.5"
            style={{ borderColor: `${zone.color}66` }}
          >
            <button
              type="button"
              onClick={onReturnToCockpit}
              title="Tap metrics to return to Cockpit"
              className="inline-flex items-center gap-2.5 rounded-full px-2 py-0.5 transition hover:bg-white/[0.10] cursor-pointer"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: zone.color, boxShadow: `0 0 10px ${zone.color}` }}
              />
              <span className="text-[14px] font-bold text-white tabular-nums whitespace-nowrap">
                {watts}W
              </span>
              <span className="text-[12px] text-white/75 tabular-nums whitespace-nowrap">
                {cadence} rpm
              </span>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setOverlayMode("compact");
              }}
              className="apple-btn-glass h-7 w-7 p-0"
              title="Expand overlay"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {overlayMode === "compact" && (
          <div className="liquid-glass-pill flex items-center gap-3 rounded-full pl-2 pr-2 py-1.5">
            <button
              type="button"
              onClick={onReturnToCockpit}
              title="Tap metrics to return to Cockpit"
              className="flex items-center gap-4 rounded-full px-3 py-1 transition hover:bg-white/[0.10] cursor-pointer"
            >
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span
                  className={`h-2 w-2 rounded-full ${paused ? "bg-[#ffd60a]" : "animate-soft-pulse bg-[#30d158]"}`}
                />
                <span className="text-[13px] font-bold text-white tabular-nums">
                  {formatDuration(elapsedSec)}
                </span>
              </div>

              <div className="h-5 w-px bg-white/[0.16]" />

              <div className="flex items-center gap-4 text-[13px] tabular-nums whitespace-nowrap">
                <div>
                  <span className="font-bold text-white">{cadence}</span>{" "}
                  <span className="text-[11px] text-white/65">rpm</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-white">{watts}W</span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-black text-black"
                    style={{ backgroundColor: zone.color }}
                  >
                    {zone.short}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-white">{resistance}</span>
                  <span className="text-[11px] text-white/65">%</span>
                </div>
              </div>
            </button>

            <div className="h-5 w-px bg-white/[0.16]" />

            <div className="flex items-center gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setOverlayMode("expanded");
                }}
                className="apple-btn-dock h-7 w-7 p-0"
                title="Expand bar"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setOverlayMode("corner");
                }}
                className="apple-btn-dock h-7 w-7 p-0"
                title="Corner peek"
              >
                <Minimize2 className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSnapTop((v) => !v);
                }}
                className="apple-btn-dock h-7 w-7 p-0"
                title={snapTop ? "Snap to bottom" : "Snap to top"}
              >
                {snapTop ? (
                  <ArrowDownToLine className="h-3.5 w-3.5" />
                ) : (
                  <ArrowUpToLine className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onReturnToCockpit();
                }}
                className="apple-btn-prominent ml-1 px-3.5 py-1.5 text-[11px] font-semibold"
              >
                Cockpit
              </button>
            </div>
          </div>
        )}

        {overlayMode === "expanded" && (
          <div className="liquid-glass-pill w-[760px] rounded-[26px] px-6 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-5 tabular-nums">
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-white/60">Time</div>
                  <div className="text-[18px] font-bold text-white">{formatDuration(elapsedSec)}</div>
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-white/60">Cadence</div>
                  <div className="text-[18px] font-bold text-white">{cadence}</div>
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-white/60">Output</div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[18px] font-bold text-white">{watts}W</span>
                    <span
                      className="rounded-full px-1.5 py-0.5 text-[10px] font-black text-black"
                      style={{ backgroundColor: zone.color }}
                    >
                      {zone.short}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-white/60">Res</div>
                  <div className="text-[18px] font-bold text-white">{resistance}%</div>
                </div>
                <div>
                  <div className="inline-flex items-center gap-1 text-[9px] uppercase tracking-wider text-white/60">
                    <Heart className="h-2.5 w-2.5 text-[#ff375f]" fill="#ff375f" /> HR
                  </div>
                  <div className="text-[18px] font-bold text-white">{heartRate}</div>
                </div>
                <div>
                  <div className="inline-flex items-center gap-1 text-[9px] uppercase tracking-wider text-white/60">
                    <Flame className="h-2.5 w-2.5 text-white/65" /> kJ
                  </div>
                  <div className="text-[18px] font-bold text-white">{Math.round(totalKj)}</div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={onTogglePause}
                  className="apple-btn-glass h-8 w-8 p-0"
                  title={paused ? "Resume" : "Pause"}
                >
                  {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                </button>
                <button
                  onClick={() => setOverlayMode("compact")}
                  className="apple-btn-glass h-8 w-8 p-0"
                  title="Compact bar"
                >
                  <Minimize2 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setSnapTop((v) => !v)}
                  className="apple-btn-glass h-8 w-8 p-0"
                  title={snapTop ? "Snap to bottom" : "Snap to top"}
                >
                  {snapTop ? <ArrowDownToLine className="h-3.5 w-3.5" /> : <ArrowUpToLine className="h-3.5 w-3.5" />}
                </button>
                <button
                  onClick={onReturnToCockpit}
                  className="apple-btn-prominent px-3.5 py-1.5 text-[11px] font-semibold"
                >
                  Cockpit
                </button>
                <button
                  onClick={onEndRide}
                  className="apple-btn-destructive h-8 w-8 p-0"
                  title="End ride"
                >
                  <Square className="h-3 w-3" fill="currentColor" />
                </button>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.12]">
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{ width: `${pctFtp}%`, backgroundColor: zone.color }}
                />
              </div>
              {blockState && (
                <span className="text-[11px] font-semibold text-white/85 tabular-nums whitespace-nowrap">
                  {blockState.block.label} · {POWER_ZONES[blockState.block.targetZone - 1].short} ·{" "}
                  {formatDuration(blockState.remainingInBlock)}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
