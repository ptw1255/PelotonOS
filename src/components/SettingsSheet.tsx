import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  RefreshCw,
  Settings,
  Wifi,
  X,
} from "lucide-react";

interface SettingsSheetProps {
  onToast: (msg: string) => void;
  onClose: () => void;
}

interface OtaState {
  installedSha: string | null;
  installedMessage: string | null;
  autoUpdateWifi: boolean;
  lastCheckedLabel: string | null;
}

interface RemoteCommitInfo {
  sha: string;
  message: string;
}

const OTA_STORAGE_KEY = "veloos.ota.v1";
const CURRENT_VERSION = "0.1.0";
const REPO_API_URL = "https://api.github.com/repos/ptw1255/PelotonOS/commits/main";

type CheckStatus = "idle" | "checking" | "up_to_date" | "available" | "updating" | "offline";

function loadOtaState(): OtaState {
  try {
    const raw = localStorage.getItem(OTA_STORAGE_KEY);
    if (!raw) {
      return {
        installedSha: null,
        installedMessage: null,
        autoUpdateWifi: true,
        lastCheckedLabel: null,
      };
    }
    const parsed = JSON.parse(raw) as Partial<OtaState>;
    return {
      installedSha: parsed.installedSha ?? null,
      installedMessage: parsed.installedMessage ?? null,
      autoUpdateWifi: parsed.autoUpdateWifi ?? true,
      lastCheckedLabel: parsed.lastCheckedLabel ?? null,
    };
  } catch {
    return {
      installedSha: null,
      installedMessage: null,
      autoUpdateWifi: true,
      lastCheckedLabel: null,
    };
  }
}

function saveOtaState(state: OtaState) {
  try {
    localStorage.setItem(OTA_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}

export function SettingsSheet({ onToast, onClose }: SettingsSheetProps) {
  const [ota, setOta] = useState<OtaState>(loadOtaState);
  const [status, setStatus] = useState<CheckStatus>(() =>
    loadOtaState().installedSha ? "up_to_date" : "idle"
  );
  const [pendingUpdate, setPendingUpdate] = useState<RemoteCommitInfo | null>(null);
  const [progress, setProgress] = useState(0);
  const progressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveOtaState(ota);
  }, [ota]);

  useEffect(() => {
    return () => {
      if (progressTimerRef.current !== null) {
        window.clearInterval(progressTimerRef.current);
      }
    };
  }, []);

  async function checkForUpdates() {
    setStatus("checking");
    setPendingUpdate(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    try {
      const res = await fetch(REPO_API_URL, {
        headers: { Accept: "application/vnd.github+json" },
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = (await res.json()) as {
        sha?: string;
        commit?: { message?: string };
      };
      const sha = typeof data.sha === "string" ? data.sha : "";
      const message =
        typeof data.commit?.message === "string"
          ? data.commit.message.split("\n")[0].trim()
          : "Latest release";

      if (!sha) throw new Error("Missing commit SHA");

      const shortSha = sha.slice(0, 7);

      if (!ota.installedSha) {
        setOta((prev) => ({
          ...prev,
          installedSha: shortSha,
          installedMessage: message,
          lastCheckedLabel: "Just now",
        }));
        setStatus("up_to_date");
      } else if (ota.installedSha !== shortSha) {
        setOta((prev) => ({ ...prev, lastCheckedLabel: "Just now" }));
        setPendingUpdate({ sha: shortSha, message });
        setStatus("available");
      } else {
        setOta((prev) => ({
          ...prev,
          installedMessage: message,
          lastCheckedLabel: "Just now",
        }));
        setStatus("up_to_date");
      }
    } catch {
      setOta((prev) => ({ ...prev, lastCheckedLabel: "Just now" }));
      setStatus("offline");
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  function triggerSimulatedUpdate() {
    setPendingUpdate({
      sha: "next01a",
      message: "UI polish & smoother Glass transitions (demo)",
    });
    setStatus("available");
  }

  function applyUpdate() {
    if (!pendingUpdate) return;
    setStatus("updating");
    setProgress(8);

    const target = pendingUpdate;
    if (progressTimerRef.current !== null) {
      window.clearInterval(progressTimerRef.current);
    }

    progressTimerRef.current = window.setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(100, prev + 16);
        if (next >= 100) {
          if (progressTimerRef.current !== null) {
            window.clearInterval(progressTimerRef.current);
            progressTimerRef.current = null;
          }
          window.setTimeout(() => {
            setOta((current) => ({
              ...current,
              installedSha: target.sha,
              installedMessage: target.message,
              lastCheckedLabel: "Just now",
            }));
            setPendingUpdate(null);
            setProgress(0);
            setStatus("up_to_date");
            onToast(`Updated PelotonOS to ${target.sha}`);
          }, 220);
        }
        return next;
      });
    }, 150);
  }

  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/58 backdrop-blur-xl p-6 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="liquid-glass relative w-full max-w-[600px] rounded-[28px] p-6 cursor-default"
      >
        <button
          onClick={onClose}
          className="apple-btn-dock absolute right-5 top-5 h-8 w-8 p-0"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3.5 pr-10">
          <div className="flex h-11 w-11 items-center justify-center rounded-[14px] border border-white/[0.2] bg-white/[0.12] shadow-inner">
            <Settings className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-[20px] font-bold tracking-[-0.025em] text-white">
              Settings
            </h2>
            <p className="text-[12px] text-[var(--os-secondary)]">
              Software updates &amp; bike preferences
            </p>
          </div>
        </div>

        {/* Software Update Card */}
        <div className="mt-5 rounded-[22px] border border-white/[0.14] bg-black/26 p-5 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[15px] font-bold text-white whitespace-nowrap">
                  PelotonOS {CURRENT_VERSION}
                </span>
                {status === "up_to_date" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#30d158]/18 px-2.5 py-0.5 text-[10px] font-semibold text-[#4ce572] whitespace-nowrap">
                    <CheckCircle2 className="h-3 w-3" />
                    Up to Date
                  </span>
                )}
                {status === "available" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#0a84ff]/24 px-2.5 py-0.5 text-[10px] font-semibold text-[#64d2ff] whitespace-nowrap">
                    <Download className="h-3 w-3" />
                    Update Available
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-[11px] text-white/55 font-mono">
                ptw1255/PelotonOS · main
              </div>
            </div>

            {status === "available" ? (
              <button
                onClick={applyUpdate}
                className="apple-btn-blue gap-1.5 px-4 py-2 text-[12px] font-semibold shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                Update Now
              </button>
            ) : (
              <button
                disabled={status === "checking" || status === "updating"}
                onClick={checkForUpdates}
                className="apple-btn-blue gap-1.5 px-4 py-2 text-[12px] font-semibold disabled:opacity-70 shrink-0"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${status === "checking" ? "animate-spin" : ""}`}
                />
                {status === "checking" ? "Checking…" : "Check for Updates"}
              </button>
            )}
          </div>

          {status === "updating" ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-white/80 tabular-nums">
                <span>Downloading &amp; applying {pendingUpdate?.sha}…</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.12]">
                <div
                  className="h-full rounded-full bg-[#0a84ff] transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : status === "available" && pendingUpdate ? (
            <div className="rounded-2xl border border-[#0a84ff]/30 bg-[#0a84ff]/10 px-3.5 py-2.5 text-[12px] text-white/90">
              <span className="font-mono text-[11px] text-[#64d2ff]">
                {pendingUpdate.sha}
              </span>{" "}
              · {pendingUpdate.message}
            </div>
          ) : status === "offline" ? (
            <div className="text-[12px] text-white/65">
              Could not reach GitHub right now. Check Wi-Fi or try again shortly.
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 text-[12px] text-white/75">
              <span className="truncate">
                {ota.installedSha ? (
                  <>
                    PelotonOS is up to date ·{" "}
                    <span className="font-mono text-[11px] text-white/90">
                      {ota.installedSha}
                    </span>
                    {ota.installedMessage ? ` · ${ota.installedMessage}` : ""}
                  </>
                ) : (
                  "Tap Check for Updates to query GitHub for new builds."
                )}
              </span>
              {ota.lastCheckedLabel && (
                <span className="text-[11px] text-white/45 whitespace-nowrap shrink-0">
                  Checked {ota.lastCheckedLabel}
                </span>
              )}
            </div>
          )}

          {status !== "available" && status !== "updating" && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={triggerSimulatedUpdate}
                className="text-[11px] font-medium text-white/45 underline-offset-2 transition hover:text-white/80 hover:underline whitespace-nowrap"
              >
                Test OTA Flow
              </button>
            </div>
          )}
        </div>

        {/* Compact Settings Rows */}
        <div className="mt-4 divide-y divide-white/[0.08] rounded-[22px] border border-white/[0.12] bg-black/22 overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-5 py-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <Wifi className="h-4 w-4 text-white/75 shrink-0" />
              <div>
                <div className="text-[13px] font-semibold text-white">
                  Automatic Updates on Wi-Fi
                </div>
                <div className="text-[11px] text-white/55">
                  Download new PelotonOS builds automatically when idle
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={ota.autoUpdateWifi}
              onClick={() =>
                setOta((prev) => ({
                  ...prev,
                  autoUpdateWifi: !prev.autoUpdateWifi,
                }))
              }
              className="relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200"
              style={{
                backgroundColor: ota.autoUpdateWifi
                  ? "#30d158"
                  : "rgba(255,255,255,0.20)",
              }}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform duration-200 ${
                  ota.autoUpdateWifi ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 px-5 py-3.5">
            <div>
              <div className="text-[13px] font-semibold text-white">
                Hardware Target
              </div>
              <div className="text-[11px] text-white/55">
                PLTN-RB1V1 · Android 7.0 (API 24)
              </div>
            </div>
            <span className="text-[11px] font-medium text-white/55 whitespace-nowrap">
              Wi-Fi OTA + Wireless ADB (:5555)
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-5 flex justify-end">
          <button
            onClick={onClose}
            className="apple-btn-prominent px-6 py-2 text-[12px] font-semibold"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
