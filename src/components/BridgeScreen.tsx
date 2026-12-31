import {
  ArrowLeft,
  Bluetooth,
  CheckCircle2,
  Cpu,
  Heart,
  Radio,
  Terminal,
  Watch,
} from "lucide-react";
import { formatUartPackets } from "../lib/bikePhysics";

export interface PairedDevice {
  id: string;
  name: string;
  role: string;
  profile: string;
  connected: boolean;
}

interface BridgeScreenProps {
  ftmsBroadcasting: boolean;
  devices: PairedDevice[];
  watts: number;
  cadence: number;
  resistance: number;
  onToggleBroadcast: () => void;
  onToggleDevice: (id: string) => void;
  onBack: () => void;
}

export function BridgeScreen({
  ftmsBroadcasting,
  devices,
  watts,
  cadence,
  resistance,
  onToggleBroadcast,
  onToggleDevice,
  onBack,
}: BridgeScreenProps) {
  const packets = formatUartPackets(watts, cadence, resistance);
  const watchConnected = devices.some((d) => d.id === "watch" && d.connected);
  const healthLive = ftmsBroadcasting && watchConnected;

  return (
    <div
      onClick={onBack}
      className="flex h-full flex-col gap-4 overflow-y-auto px-6 py-5 no-scrollbar cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center justify-between cursor-default"
      >
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="liquid-glass-pill inline-flex h-9 w-9 items-center justify-center rounded-full text-white hover:brightness-110"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-[20px] font-bold tracking-[-0.02em] text-white">
              Open-Source Hardware &amp; BLE FTMS Bridge
            </h1>
            <p className="text-[12px] text-[#a1a1aa]">
              PLTN-RB1V1 · Android 7 (API 24) · MediaTek MT8173 · OpenPelo + Grupetto / QZ architecture
            </p>
          </div>
        </div>

        <button
          onClick={onToggleBroadcast}
          className={ftmsBroadcasting ? "apple-btn-glass gap-2 px-5 py-2 text-[12px] font-semibold" : "apple-btn-blue gap-2 px-5 py-2 text-[12px] font-semibold"}
        >
          <Radio
            className={`h-4 w-4 ${ftmsBroadcasting ? "animate-soft-pulse text-[#30d158]" : "text-white"}`}
          />
          {ftmsBroadcasting ? "Stop FTMS Broadcast" : "Start FTMS Broadcast"}
        </button>
      </div>

      <div className="grid grid-cols-12 gap-4 flex-1 min-h-0">
        {/* Left: BLE Paired Devices */}
        <div className="col-span-7 flex flex-col gap-3">
          <div
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass rounded-[24px] p-4 cursor-default"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <Bluetooth
                  className="h-4 w-4 shrink-0"
                  style={{ color: ftmsBroadcasting ? "#30d158" : "#a1a1aa" }}
                />
                <span className="text-[13px] font-semibold text-white truncate">
                  Advertising as <code className="rounded bg-white/[0.08] px-1.5 py-0.5">VeloOS-RB1V1</code>
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {healthLive ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#ff375f]/30 bg-[#ff375f]/14 px-2.5 py-0.5 text-[10px] font-semibold text-white whitespace-nowrap">
                    <Heart className="h-2.5 w-2.5 text-[#ff375f]" fill="#ff375f" />
                    Apple Health Live
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-medium text-white/60 whitespace-nowrap">
                    Connect Apple Watch
                  </span>
                )}
              </div>
            </div>
            <div className="mt-1 text-[10px] font-medium text-[#a1a1aa] tabular-nums">
              FTMS 0x1826 · CPS 0x1818 · CSC 0x1816
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {devices.map((d) => (
                <button
                  key={d.id}
                  onClick={() => onToggleDevice(d.id)}
                  className="flex items-start justify-between gap-2 rounded-2xl border p-3 text-left transition"
                  style={{
                    backgroundColor: d.connected
                      ? "rgba(48,209,88,0.1)"
                      : "rgba(255,255,255,0.03)",
                    borderColor: d.connected
                      ? "rgba(48,209,88,0.38)"
                      : "rgba(255,255,255,0.08)",
                  }}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[13px] font-semibold text-white">
                      {d.id === "watch" || d.id === "polar" ? (
                        <Watch className="h-3.5 w-3.5 text-[#ff375f]" />
                      ) : (
                        <Bluetooth className="h-3.5 w-3.5 text-[#0a84ff]" />
                      )}
                      <span className="truncate">{d.name}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#a1a1aa] truncate">{d.role}</div>
                    <div className="mt-1.5 inline-block rounded-full bg-white/[0.07] px-2 py-0.5 text-[10px] font-medium text-[#d4d4d8]">
                      {d.profile}
                    </div>
                  </div>
                  <CheckCircle2
                    className="h-4 w-4 shrink-0"
                    style={{ color: d.connected ? "#30d158" : "rgba(255,255,255,0.18)" }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Apple Watch → Apple Health Guide */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass rounded-[22px] px-4 py-3 cursor-default"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white whitespace-nowrap">
              <Heart className="h-3.5 w-3.5 text-[#ff375f]" fill="#ff375f" />
              Apple Watch → Apple Health (watchOS 10+)
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 text-[10px] text-white/80 leading-snug">
              <div className="rounded-xl border border-white/[0.07] bg-black/25 px-2.5 py-1.5">
                <span className="font-semibold text-white">1.</span> Pair <span className="font-mono text-white/95">VeloOS-RB1V1</span> in Watch Bluetooth
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-black/25 px-2.5 py-1.5">
                <span className="font-semibold text-white">2.</span> Start <span className="font-semibold text-white">Indoor Cycle</span> on Watch
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-black/25 px-2.5 py-1.5">
                <span className="font-semibold text-white">3.</span> Watts, cadence &amp; HR save directly to Apple Health &amp; Rings
              </div>
            </div>
            <div className="mt-1.5 text-[10px] text-white/50">
              Optional Watch HR on screen via HeartCast / QZ Watch app
            </div>
          </div>

          {/* Open Source Stack Mapping */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass rounded-[22px] px-4 py-3 cursor-default"
          >
            <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#a1a1aa]">
              <Cpu className="h-3.5 w-3.5" /> On-Bike Deployment Blueprint (No Root)
            </div>
            <div className="grid grid-cols-3 gap-2 text-[10px]">
              <div className="rounded-xl border border-white/[0.07] bg-black/30 px-2.5 py-2">
                <div className="font-semibold text-white">1. OpenPelo (ADB)</div>
                <div className="mt-0.5 text-[#a1a1aa] leading-snug">
                  Unlocks USB debugging &amp; swaps Peloton launcher cleanly.
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-black/30 px-2.5 py-2">
                <div className="font-semibold text-white">2. Grupetto / QZ</div>
                <div className="mt-0.5 text-[#a1a1aa] leading-snug">
                  Reads RB1V1 serial sensors &amp; broadcasts BLE FTMS to Zwift.
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-black/30 px-2.5 py-2">
                <div className="font-semibold text-white">3. VeloOS (API 24)</div>
                <div className="mt-0.5 text-[#a1a1aa] leading-snug">
                  This exact UI ported as a lean Kotlin launcher + overlay.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live Simulated UART Serial Inspector */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="liquid-glass col-span-5 flex flex-col rounded-[24px] p-4 cursor-default"
        >
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-[#30d158]" />
              <span className="text-[12px] font-semibold text-white">
                Simulated Serial Bus
              </span>
            </div>
            <span className="text-[10px] font-mono text-[#71717a]">
              /dev/ttyMT0 · 19200 8N1
            </span>
          </div>

          <div className="mt-3 space-y-2.5 flex-1">
            {packets.map((pkt) => (
              <div
                key={pkt.cmd}
                className="rounded-xl border border-white/[0.06] bg-black/40 p-3 font-mono text-[11px]"
              >
                <div className="flex items-center justify-between text-[#a1a1aa]">
                  <span>
                    <strong className="text-[#64d2ff]">{pkt.cmd}</strong> · {pkt.label}
                  </span>
                  <span className="font-bold text-[#30d158]">{pkt.decoded}</span>
                </div>
                <div className="mt-1.5 text-[11px] text-[#e4e4e7] tracking-wide">
                  {pkt.rawHex}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 rounded-xl bg-white/[0.04] px-3 py-2 text-[11px] text-[#a1a1aa]">
            Move the Resistance or Cadence sliders below to watch live UART frames decode in real time.
          </div>
        </div>
      </div>
    </div>
  );
}
