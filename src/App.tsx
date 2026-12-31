import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Eye } from "lucide-react";
import {
  AppleTvSignInModal,
  type AppleTvAccount,
} from "./components/AppleTvSignInModal";
import { BridgeScreen, type PairedDevice } from "./components/BridgeScreen";
import { HardwareSimDock } from "./components/HardwareSimDock";
import { HistorySheet } from "./components/HistorySheet";
import { HomeScreen } from "./components/HomeScreen";
import { MediaOverlayScreen } from "./components/MediaOverlayScreen";
import { ProfileModal } from "./components/ProfileModal";
import { RideCockpit } from "./components/RideCockpit";
import { SettingsSheet } from "./components/SettingsSheet";
import { SummaryScreen } from "./components/SummaryScreen";
import { TopStatusBar } from "./components/TopStatusBar";
import { WorkoutsSheet } from "./components/WorkoutsSheet";
import {
  computeAutoHeartRate,
  computePowerZone,
  computeSpeedMph,
  computeWatts,
} from "./lib/bikePhysics";
import {
  loadActiveRiderId,
  loadProfiles,
  loadRides,
  saveActiveRiderId,
  saveProfiles,
  saveRides,
  type RiderProfile,
  type SavedRide,
} from "./lib/profiles";
import type { MediaAppId, StructuredWorkout } from "./lib/workouts";

type Screen = "home" | "cockpit" | "overlay" | "bridge" | "summary";

const APPLE_TV_KEY = "veloos.appletv.v1";

function loadAppleTvAccount(): AppleTvAccount | null {
  try {
    const raw = localStorage.getItem(APPLE_TV_KEY);
    return raw ? (JSON.parse(raw) as AppleTvAccount) : null;
  } catch {
    return null;
  }
}

const INITIAL_DEVICES: PairedDevice[] = [
  { id: "watch", name: "Apple Watch", role: "Apple Health · Indoor Cycle", profile: "CPS 0x1818 · CSC · FTMS", connected: true },
  { id: "zwift", name: "Zwift · Apple TV", role: "External display", profile: "FTMS 0x1826", connected: false },
  { id: "ipad", name: "iPad Pro", role: "Companion / TrainerRoad", profile: "CPS 0x1818", connected: false },
  { id: "polar", name: "Polar H10 Strap", role: "Heart rate source", profile: "HRS 0x180D", connected: false },
];

export function App() {
  const [profiles, setProfiles] = useState<RiderProfile[]>(loadProfiles);
  const [activeRiderId, setActiveRiderId] = useState<string>(() =>
    loadActiveRiderId(loadProfiles())
  );
  const [rides, setRides] = useState<SavedRide[]>(loadRides);
  const [appleTvAccount, setAppleTvAccount] = useState<AppleTvAccount | null>(loadAppleTvAccount);
  const [appleTvModalOpen, setAppleTvModalOpen] = useState(false);
  const [launchAppleTvAfterSignIn, setLaunchAppleTvAfterSignIn] = useState(false);
  const [workoutsSheetOpen, setWorkoutsSheetOpen] = useState(false);
  const [historySheetOpen, setHistorySheetOpen] = useState(false);
  const [settingsSheetOpen, setSettingsSheetOpen] = useState(false);

  const activeRider = useMemo(
    () => profiles.find((p) => p.id === activeRiderId) ?? profiles[0],
    [profiles, activeRiderId]
  );

  // Navigation & UI state
  const [screen, setScreen] = useState<Screen>("home");
  const [previousRideScreen, setPreviousRideScreen] = useState<"home" | "cockpit" | "overlay">("home");
  const [mediaApp, setMediaApp] = useState<MediaAppId>("appletv");
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [showSimDock, setShowSimDock] = useState(true);
  const [wallpaperSrc, setWallpaperSrc] = useState("/wallpaper.jpg");
  const [toast, setToast] = useState<string | null>(null);

  // BLE FTMS Bridge state
  const [ftmsBroadcasting, setFtmsBroadcasting] = useState(true);
  const [devices, setDevices] = useState<PairedDevice[]>(INITIAL_DEVICES);
  const appleWatchConnected = devices.some((d) => d.id === "watch" && d.connected);
  const hrConnected = devices.some((d) => (d.id === "watch" || d.id === "polar") && d.connected);
  const hrSourceLabel = appleWatchConnected ? "Apple Watch" : "Polar H10";

  // Simulated hardware telemetry
  const [resistance, setResistance] = useState(44);
  const [cadence, setCadence] = useState(84);
  const [autoDemo, setAutoDemo] = useState(false);

  const watts = useMemo(
    () => computeWatts(cadence, resistance),
    [cadence, resistance]
  );
  const speedMph = useMemo(() => computeSpeedMph(watts), [watts]);
  const liveZone = useMemo(
    () => computePowerZone(watts, activeRider.ftp),
    [watts, activeRider.ftp]
  );
  const heartRate = useMemo(
    () => computeAutoHeartRate(watts, activeRider.ftp, activeRider.maxHr),
    [watts, activeRider.ftp, activeRider.maxHr]
  );

  // Active ride state
  const [rideActive, setRideActive] = useState(false);
  const [activeWorkout, setActiveWorkout] = useState<StructuredWorkout | null>(null);
  const [paused, setPaused] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [totalKj, setTotalKj] = useState(0);
  const [distanceMi, setDistanceMi] = useState(0);
  const [powerSamples, setPowerSamples] = useState<number[]>([0, 0, 0, 0, 0]);
  const [zoneSeconds, setZoneSeconds] = useState<[number, number, number, number, number, number, number]>([0, 0, 0, 0, 0, 0, 0]);
  const sumWattsRef = useRef(0);
  const maxWattsRef = useRef(0);
  const sumCadenceRef = useRef(0);
  const sumResRef = useRef(0);
  const sumHrRef = useRef(0);
  const tickCountRef = useRef(0);

  const [summaryRide, setSummaryRide] = useState<SavedRide | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }

  useEffect(() => saveProfiles(profiles), [profiles]);
  useEffect(() => saveRides(rides), [rides]);
  useEffect(() => saveActiveRiderId(activeRiderId), [activeRiderId]);
  useEffect(() => {
    try {
      if (appleTvAccount) localStorage.setItem(APPLE_TV_KEY, JSON.stringify(appleTvAccount));
      else localStorage.removeItem(APPLE_TV_KEY);
    } catch {
      // Ignore storage errors
    }
  }, [appleTvAccount]);

  // Ambient glass glow shifts subtly with active power zone while riding
  const ambientGlow = rideActive ? `${liveZone.color}4D` : "rgba(10, 132, 255, 0.22)";

  // 1 Hz Ride telemetry ticker
  const latestRef = useRef({ watts, cadence, resistance, heartRate, speedMph, ftp: activeRider.ftp });
  latestRef.current = { watts, cadence, resistance, heartRate, speedMph, ftp: activeRider.ftp };

  useEffect(() => {
    if (!rideActive || paused) return;
    const id = window.setInterval(() => {
      const s = latestRef.current;
      setElapsedSec((prev) => prev + 1);
      setTotalKj((prev) => prev + s.watts / 1000);
      setDistanceMi((prev) => prev + s.speedMph / 3600);
      setPowerSamples((prev) => [...prev.slice(-179), s.watts]);
      const z = computePowerZone(s.watts, s.ftp).zone - 1;
      setZoneSeconds((prev) => {
        const next = [...prev] as [number, number, number, number, number, number, number];
        next[z] += 1;
        return next;
      });
      sumWattsRef.current += s.watts;
      maxWattsRef.current = Math.max(maxWattsRef.current, s.watts);
      sumCadenceRef.current += s.cadence;
      sumResRef.current += s.resistance;
      sumHrRef.current += s.heartRate;
      tickCountRef.current += 1;
    }, 1000);
    return () => clearInterval(id);
  }, [rideActive, paused]);

  // Auto-ride demo oscillator
  const demoPhaseRef = useRef(0);
  useEffect(() => {
    if (!autoDemo) return;
    const id = window.setInterval(() => {
      demoPhaseRef.current += 0.16;
      const t = demoPhaseRef.current;
      const nextRes = Math.round(46 + 14 * Math.sin(t * 0.55) + 4 * Math.cos(t * 1.4));
      const nextCad = Math.round(84 + 12 * Math.sin(t * 0.8 + 0.6));
      setResistance(Math.max(25, Math.min(72, nextRes)));
      setCadence(Math.max(66, Math.min(104, nextCad)));
    }, 450);
    return () => clearInterval(id);
  }, [autoDemo]);

  // Keyboard shortcuts
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (appleTvModalOpen) {
          setAppleTvModalOpen(false);
          setLaunchAppleTvAfterSignIn(false);
        } else if (profileModalOpen) {
          setProfileModalOpen(false);
        } else if (settingsSheetOpen) {
          setSettingsSheetOpen(false);
        } else if (workoutsSheetOpen) {
          setWorkoutsSheetOpen(false);
        } else if (historySheetOpen) {
          setHistorySheetOpen(false);
        } else if (screen === "bridge") {
          setScreen(previousRideScreen);
        } else if (screen === "summary") {
          setScreen("home");
        } else if (screen === "overlay") {
          setScreen("cockpit");
        }
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setAutoDemo(false);
        setResistance((r) => Math.min(100, r + 2));
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setAutoDemo(false);
        setResistance((r) => Math.max(0, r - 2));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setAutoDemo(false);
        setCadence((c) => Math.min(130, c + 3));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setAutoDemo(false);
        setCadence((c) => Math.max(0, c - 3));
      } else if (e.key === " " && rideActive) {
        e.preventDefault();
        setPaused((p) => !p);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    rideActive,
    appleTvModalOpen,
    profileModalOpen,
    settingsSheetOpen,
    workoutsSheetOpen,
    historySheetOpen,
    screen,
    previousRideScreen,
  ]);

  function resetRideMetrics() {
    setElapsedSec(0);
    setTotalKj(0);
    setDistanceMi(0);
    setPaused(false);
    setPowerSamples(Array(12).fill(watts));
    setZoneSeconds([0, 0, 0, 0, 0, 0, 0]);
    sumWattsRef.current = 0;
    maxWattsRef.current = watts;
    sumCadenceRef.current = 0;
    sumResRef.current = 0;
    sumHrRef.current = 0;
    tickCountRef.current = 0;
  }

  function startJustRide() {
    if (rideActive) {
      setScreen("cockpit");
      return;
    }
    setActiveWorkout(null);
    resetRideMetrics();
    setRideActive(true);
    setScreen("cockpit");
  }

  function startWorkout(workout: StructuredWorkout) {
    setActiveWorkout(workout);
    resetRideMetrics();
    setRideActive(true);
    setScreen("cockpit");
  }

  function launchMedia(app: MediaAppId) {
    setMediaApp(app);
    if (!rideActive) {
      setActiveWorkout(null);
      resetRideMetrics();
      setRideActive(true);
    }
    setScreen("overlay");
  }

  function openMedia(app: MediaAppId) {
    if (app === "appletv" && !appleTvAccount) {
      setLaunchAppleTvAfterSignIn(true);
      setAppleTvModalOpen(true);
      return;
    }
    launchMedia(app);
  }

  function endRide() {
    const ticks = Math.max(1, tickCountRef.current);
    const label =
      mediaApp === "appletv"
        ? "Apple TV+"
        : `${mediaApp[0].toUpperCase()}${mediaApp.slice(1)}`;
    const saved: SavedRide = {
      id: `ride_${Date.now()}`,
      riderId: activeRider.id,
      dateIso: new Date().toISOString(),
      title: activeWorkout
        ? activeWorkout.title
        : screen === "overlay"
          ? `Just Ride · ${label}`
          : "Just Ride",
      mode: activeWorkout ? "workout" : screen === "overlay" ? "media" : "just-ride",
      durationSec: Math.max(1, elapsedSec),
      totalKj: Math.max(0, Math.round(totalKj)),
      avgWatts: Math.round(sumWattsRef.current / ticks),
      maxWatts: Math.round(maxWattsRef.current),
      avgCadence: Math.round(sumCadenceRef.current / ticks),
      avgResistance: Math.round(sumResRef.current / ticks),
      avgHr: Math.round(sumHrRef.current / ticks),
      distanceMi: Math.round(distanceMi * 10) / 10,
      calories: Math.round(totalKj * 1.12),
      zoneSeconds,
      powerSamples: powerSamples.length >= 2 ? powerSamples : [watts, watts],
    };
    setRides((prev) => [saved, ...prev]);
    setRideActive(false);
    setPaused(false);
    setAutoDemo(false);
    setSummaryRide(saved);
    setScreen("summary");
    showToast("Ride saved to profile");
  }

  function openBridge() {
    if (screen === "cockpit" || screen === "overlay" || screen === "home") {
      setPreviousRideScreen(screen);
    }
    setScreen("bridge");
  }

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center px-4 py-5 sm:px-8 overflow-hidden">
      {/* Ambient blurred wallpaper echo behind the bezel */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-cover bg-center scale-110"
        style={{
          backgroundImage: "url('/wallpaper.jpg'), url('/wallpaper-default.svg')",
          filter: "blur(42px) saturate(140%) brightness(0.36)",
        }}
      />

      {/* Peloton RB1V1 21.5" 16:9 Screen Bezel */}
      <div
        className="relative w-full max-w-[1180px] rounded-[34px] border border-white/[0.22] bg-[#04060b] p-3 sm:p-4"
        style={{
          boxShadow:
            "0 44px 120px rgba(0,0,0,0.78), inset 0 1px 0 rgba(255,255,255,0.22)",
        }}
      >
        <div className="absolute left-1/2 top-1.5 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-white/25" />

        {/* 16:9 Photo-Refractive Liquid Glass Viewport */}
        <div
          className="relative flex w-full flex-col overflow-hidden rounded-[22px] border border-white/[0.18]"
          style={{
            aspectRatio: "16 / 9",
            ["--zone-glow" as string]: ambientGlow,
          }}
        >
          {/* Active wallpaper backdrop */}
          <img
            src={wallpaperSrc}
            alt=""
            aria-hidden="true"
            onError={() => setWallpaperSrc("/wallpaper-default.svg")}
            className="wallpaper-drift pointer-events-none absolute inset-0 h-full w-full object-cover select-none transition-[filter] duration-500"
            style={{
              filter:
                screen === "cockpit"
                  ? "blur(12px) saturate(140%) brightness(0.76)"
                  : screen === "bridge" || screen === "summary"
                    ? "blur(5px) saturate(125%) brightness(0.84)"
                    : "saturate(112%) brightness(0.96)",
            }}
          />

          {/* Subtle optical scrim + live Power Zone glow during rides */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-all duration-500"
            style={{
              background:
                screen === "cockpit"
                  ? `radial-gradient(circle at 50% 62%, ${liveZone.color}32 0%, transparent 58%), rgba(6, 10, 20, 0.44)`
                  : screen === "bridge" || screen === "summary"
                    ? "linear-gradient(180deg, rgba(6,12,24,0.34) 0%, rgba(6,12,24,0.24) 50%, rgba(6,12,24,0.44) 100%)"
                    : "linear-gradient(180deg, rgba(6,12,24,0.24) 0%, rgba(6,12,24,0.06) 45%, rgba(6,12,24,0.36) 100%)",
            }}
          />
          <TopStatusBar
            profiles={profiles}
            activeRider={activeRider}
            appleTvAccount={appleTvAccount}
            onSelectRider={(id) => {
              setActiveRiderId(id);
              const next = profiles.find((p) => p.id === id);
              if (next) showToast(`Switched to ${next.name}`);
            }}
            onEditProfile={() => setProfileModalOpen(true)}
            onOpenAppleTv={() => {
              setLaunchAppleTvAfterSignIn(false);
              setAppleTvModalOpen(true);
            }}
            onOpenBridge={openBridge}
            onOpenSettings={() => setSettingsSheetOpen(true)}
            onGoHome={() => setScreen("home")}
            ftmsBroadcasting={ftmsBroadcasting}
            hrConnected={hrConnected}
            hrSourceLabel={hrSourceLabel}
            heartRate={heartRate}
            showHomeButton={screen !== "home"}
            showResumeRidePill={rideActive && (screen === "home" || screen === "bridge")}
            watts={watts}
            onReturnToRide={() => setScreen("cockpit")}
          />

          <div className="relative flex-1 min-h-0">
            {screen === "home" && (
              <HomeScreen
                activeRider={activeRider}
                rides={rides}
                appleTvAccount={appleTvAccount}
                ftmsBroadcasting={ftmsBroadcasting}
                appleWatchConnected={appleWatchConnected}
                rideActive={rideActive}
                onStartJustRide={startJustRide}
                onOpenWorkouts={() => setWorkoutsSheetOpen(true)}
                onOpenHistory={() => setHistorySheetOpen(true)}
                onOpenMedia={openMedia}
                onOpenBridge={openBridge}
              />
            )}

            {screen === "cockpit" && (
              <RideCockpit
                activeRider={activeRider}
                workout={activeWorkout}
                elapsedSec={elapsedSec}
                paused={paused}
                cadence={cadence}
                resistance={resistance}
                watts={watts}
                heartRate={heartRate}
                totalKj={totalKj}
                distanceMi={distanceMi}
                speedMph={speedMph}
                powerSamples={powerSamples}
                onTogglePause={() => setPaused((p) => !p)}
                onOpenOverlay={() => setScreen("overlay")}
                onEndRide={endRide}
              />
            )}

            {screen === "overlay" && (
              <MediaOverlayScreen
                activeApp={mediaApp}
                activeRider={activeRider}
                appleTvAccount={appleTvAccount}
                workout={activeWorkout}
                elapsedSec={elapsedSec}
                paused={paused}
                cadence={cadence}
                resistance={resistance}
                watts={watts}
                heartRate={heartRate}
                totalKj={totalKj}
                onChangeApp={setMediaApp}
                onOpenAppleTvSignIn={() => {
                  setLaunchAppleTvAfterSignIn(false);
                  setAppleTvModalOpen(true);
                }}
                onTogglePause={() => setPaused((p) => !p)}
                onReturnToCockpit={() => setScreen("cockpit")}
                onEndRide={endRide}
              />
            )}

            {screen === "bridge" && (
              <BridgeScreen
                ftmsBroadcasting={ftmsBroadcasting}
                devices={devices}
                watts={watts}
                cadence={cadence}
                resistance={resistance}
                onToggleBroadcast={() => {
                  setFtmsBroadcasting((v) => {
                    showToast(!v ? "BLE FTMS broadcast started" : "BLE FTMS broadcast stopped");
                    return !v;
                  });
                }}
                onToggleDevice={(id) => {
                  setDevices((prev) =>
                    prev.map((d) => (d.id === id ? { ...d, connected: !d.connected } : d))
                  );
                }}
                onBack={() => setScreen(previousRideScreen)}
              />
            )}

            {screen === "summary" && summaryRide && (
              <SummaryScreen
                ride={summaryRide}
                rider={profiles.find((p) => p.id === summaryRide.riderId) ?? activeRider}
                appleWatchConnected={appleWatchConnected}
                ftmsBroadcasting={ftmsBroadcasting}
                onExportFit={() => showToast("Simulated .FIT file exported")}
                onSyncStrava={() => showToast("Synced to Strava (demo)")}
                onDone={() => setScreen("home")}
              />
            )}

            {workoutsSheetOpen && (
              <WorkoutsSheet
                activeRider={activeRider}
                onSelectWorkout={(w) => {
                  setWorkoutsSheetOpen(false);
                  startWorkout(w);
                }}
                onClose={() => setWorkoutsSheetOpen(false)}
              />
            )}

            {historySheetOpen && (
              <HistorySheet
                activeRider={activeRider}
                rides={rides}
                onSelectRide={(ride) => {
                  setHistorySheetOpen(false);
                  setSummaryRide(ride);
                  setScreen("summary");
                }}
                onClose={() => setHistorySheetOpen(false)}
              />
            )}

            {settingsSheetOpen && (
              <SettingsSheet
                onToast={showToast}
                onClose={() => setSettingsSheetOpen(false)}
              />
            )}

            {profileModalOpen && (
              <ProfileModal
                rider={activeRider}
                onSave={(updated) => {
                  setProfiles((prev) =>
                    prev.map((p) => (p.id === updated.id ? updated : p))
                  );
                  showToast(`Updated ${updated.name}'s FTP to ${updated.ftp}W`);
                }}
                onClose={() => setProfileModalOpen(false)}
              />
            )}

            {appleTvModalOpen && (
              <AppleTvSignInModal
                account={appleTvAccount}
                defaultName={activeRider.name}
                onSignIn={(acct) => {
                  setAppleTvAccount(acct);
                  setAppleTvModalOpen(false);
                  showToast("Signed in to Apple TV+");
                  if (launchAppleTvAfterSignIn) {
                    setLaunchAppleTvAfterSignIn(false);
                    launchMedia("appletv");
                  }
                }}
                onSignOut={() => {
                  setAppleTvAccount(null);
                  setAppleTvModalOpen(false);
                  showToast("Signed out of Apple TV+");
                }}
                onClose={() => {
                  setAppleTvModalOpen(false);
                  setLaunchAppleTvAfterSignIn(false);
                }}
              />
            )}

            {toast && (
              <div className="liquid-glass-pill pointer-events-none absolute top-4 left-1/2 z-50 -translate-x-1/2 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[12px] font-semibold text-white">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#30d158]" />
                {toast}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compact Hardware Simulator Bar */}
      {showSimDock ? (
        <HardwareSimDock
          resistance={resistance}
          cadence={cadence}
          watts={watts}
          autoDemo={autoDemo}
          onResistanceChange={(v) => {
            setAutoDemo(false);
            setResistance(v);
          }}
          onCadenceChange={(v) => {
            setAutoDemo(false);
            setCadence(v);
          }}
          onToggleAutoDemo={() => setAutoDemo((v) => !v)}
          onHide={() => setShowSimDock(false)}
        />
      ) : (
        <button
          onClick={() => setShowSimDock(true)}
          className="liquid-glass-pill mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12px] font-semibold text-white/90"
        >
          <Eye className="h-3.5 w-3.5" />
          Show Hardware Simulator
        </button>
      )}
    </div>
  );
}
