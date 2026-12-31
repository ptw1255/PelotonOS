import { useEffect, useState } from "react";
import {
  Bluetooth,
  Check,
  ChevronLeft,
  Heart,
  Settings,
  SlidersHorizontal,
  Tv,
} from "lucide-react";
import type { AppleTvAccount } from "./AppleTvSignInModal";
import type { RiderProfile } from "../lib/profiles";

interface TopStatusBarProps {
  profiles: RiderProfile[];
  activeRider: RiderProfile;
  appleTvAccount: AppleTvAccount | null;
  onSelectRider: (id: string) => void;
  onEditProfile: () => void;
  onOpenAppleTv: () => void;
  onOpenBridge: () => void;
  onOpenSettings: () => void;
  onGoHome: () => void;
  ftmsBroadcasting: boolean;
  hrConnected: boolean;
  hrSourceLabel?: string;
  heartRate: number;
  showHomeButton: boolean;
  showResumeRidePill?: boolean;
  watts?: number;
  onReturnToRide?: () => void;
}

export function TopStatusBar({
  profiles,
  activeRider,
  appleTvAccount,
  onSelectRider,
  onEditProfile,
  onOpenAppleTv,
  onOpenBridge,
  onOpenSettings,
  onGoHome,
  ftmsBroadcasting,
  hrConnected,
  hrSourceLabel,
  heartRate,
  showHomeButton,
  showResumeRidePill,
  watts,
  onReturnToRide,
}: TopStatusBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
  );

  useEffect(() => {
    const t = setInterval(() => {
      setClock(
        new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
      );
    }, 15_000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="relative z-40 flex h-14 shrink-0 items-center justify-between px-6 pt-3">
      {/* Left: Quiet Rider Pill (plus Home chevron only when off Home) */}
      <div className="flex items-center gap-2">
        {showHomeButton && (
          <button
            onClick={onGoHome}
            className="liquid-glass-pill inline-flex h-9 items-center gap-1 rounded-full pl-2.5 pr-3.5 text-[12px] font-semibold text-white/90 transition hover:brightness-110 whitespace-nowrap"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Home
          </button>
        )}

        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="liquid-glass-pill inline-flex h-9 items-center gap-2 rounded-full pl-1.5 pr-3.5 transition hover:brightness-110 whitespace-nowrap"
          >
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white shadow-inner"
              style={{ backgroundColor: activeRider.accentColor }}
            >
              {activeRider.initials}
            </span>
            <span className="text-[12px] font-semibold text-white">
              {activeRider.name}
            </span>
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setMenuOpen(false)}
              />
              <div className="liquid-glass absolute left-0 top-11 z-50 w-60 rounded-[22px] p-2">
                <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/45">
                  Switch Rider
                </div>
                {profiles.map((p) => {
                  const active = p.id === activeRider.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => {
                        onSelectRider(p.id);
                        setMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-[14px] px-3 py-2 text-left transition hover:bg-white/[0.1]"
                    >
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white"
                        style={{ backgroundColor: p.accentColor }}
                      >
                        {p.initials}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[12px] font-semibold text-white">
                          {p.name}
                        </div>
                        <div className="text-[11px] text-white/60 tabular-nums">
                          FTP {p.ftp}W
                        </div>
                      </div>
                      {active && <Check className="h-3.5 w-3.5 text-[#30d158]" />}
                    </button>
                  );
                })}
                <div className="my-1.5 h-px bg-white/[0.1]" />
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onEditProfile();
                  }}
                  className="flex w-full items-center gap-2 rounded-[14px] px-3 py-2 text-[12px] font-medium text-white/85 transition hover:bg-white/[0.1]"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-white/65" />
                  Edit FTP &amp; Zones
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenSettings();
                  }}
                  className="flex w-full items-center gap-2 rounded-[14px] px-3 py-2 text-[12px] font-medium text-white/85 transition hover:bg-white/[0.1]"
                >
                  <Settings className="h-3.5 w-3.5 text-white/65" />
                  Settings &amp; Updates
                </button>
              </div>
            </>
          )}
        </div>

        {showResumeRidePill && onReturnToRide && (
          <button
            onClick={onReturnToRide}
            className="apple-btn-prominent h-9 gap-2 px-3.5 text-[12px] font-semibold tabular-nums"
          >
            <span className="h-2 w-2 rounded-full bg-[#30d158] animate-soft-pulse" />
            Live Ride · {watts ?? 0}W
          </button>
        )}
      </div>

      {/* Right: Whisper-Quiet Single Status Capsule */}
      <div className="liquid-glass-pill flex h-9 items-center gap-1 rounded-full px-2">
        <button
          onClick={onOpenAppleTv}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-white/90 transition hover:bg-white/[0.12] whitespace-nowrap"
          title={appleTvAccount ? appleTvAccount.email : "Sign in to Apple TV"}
        >
          <Tv className="h-3.5 w-3.5" style={{ opacity: appleTvAccount ? 1 : 0.65 }} />
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: appleTvAccount ? "#30d158" : "rgba(255,255,255,0.35)" }}
          />
        </button>

        <button
          onClick={onOpenBridge}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-white/90 transition hover:bg-white/[0.12] whitespace-nowrap"
          title={ftmsBroadcasting ? "BLE FTMS Broadcasting" : "BLE FTMS Off"}
        >
          <Bluetooth className="h-3.5 w-3.5" style={{ opacity: ftmsBroadcasting ? 1 : 0.6 }} />
          <span
            className={`h-1.5 w-1.5 rounded-full ${ftmsBroadcasting ? "animate-soft-pulse bg-[#30d158]" : "bg-white/35"}`}
          />
        </button>

        <button
          onClick={onOpenSettings}
          className="inline-flex items-center justify-center rounded-full px-2 py-1 text-white/80 transition hover:bg-white/[0.12] hover:text-white whitespace-nowrap"
          title="Settings & Software Update"
          aria-label="Settings & Software Update"
        >
          <Settings className="h-3.5 w-3.5" />
        </button>

        {hrConnected && (
          <div
            className="inline-flex items-center gap-1 px-2 text-[11px] font-semibold text-white/90 tabular-nums whitespace-nowrap"
            title={`${hrSourceLabel ?? "Heart Rate"} · ${heartRate} bpm`}
          >
            <Heart className="h-3 w-3 text-[#ff375f]" fill="#ff375f" />
            {heartRate}
          </div>
        )}

        <div className="mx-1 h-3.5 w-px bg-white/[0.16]" />

        <span className="pr-2 pl-1 text-[12px] font-semibold text-white tabular-nums whitespace-nowrap">
          {clock}
        </span>
      </div>
    </header>
  );
}
