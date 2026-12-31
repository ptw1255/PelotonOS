export interface PowerZoneDef {
  zone: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  short: string;
  name: string;
  minPct: number;
  maxPct: number | null;
  color: string;
  softBg: string;
}

export const POWER_ZONES: readonly PowerZoneDef[] = [
  { zone: 1, short: "Z1", name: "Active Recovery", minPct: 0, maxPct: 55, color: "#64d2ff", softBg: "rgba(100, 210, 255, 0.16)" },
  { zone: 2, short: "Z2", name: "Endurance", minPct: 55, maxPct: 75, color: "#30d158", softBg: "rgba(48, 209, 88, 0.16)" },
  { zone: 3, short: "Z3", name: "Tempo", minPct: 75, maxPct: 90, color: "#ffd60a", softBg: "rgba(255, 214, 10, 0.16)" },
  { zone: 4, short: "Z4", name: "Threshold", minPct: 90, maxPct: 105, color: "#ff9f0a", softBg: "rgba(255, 159, 10, 0.16)" },
  { zone: 5, short: "Z5", name: "VO2 Max", minPct: 105, maxPct: 120, color: "#ff6482", softBg: "rgba(255, 100, 130, 0.16)" },
  { zone: 6, short: "Z6", name: "Anaerobic", minPct: 120, maxPct: 150, color: "#ff453a", softBg: "rgba(255, 69, 58, 0.16)" },
  { zone: 7, short: "Z7", name: "Neuromuscular", minPct: 150, maxPct: null, color: "#bf5af2", softBg: "rgba(191, 90, 242, 0.16)" },
];

/**
 * Realistic Peloton RB1V1 flywheel power approximation.
 * Targets roughly:
 * - 80 RPM @ 40% resistance -> ~115 W
 * - 85 RPM @ 50% resistance -> ~195 W
 * - 90 RPM @ 60% resistance -> ~315 W
 */
export function computeWatts(cadenceRpm: number, resistancePct: number): number {
  const cad = Math.max(0, Math.min(140, cadenceRpm));
  const res = Math.max(0, Math.min(100, resistancePct));
  if (cad < 1) return 0;

  const cadFactor = Math.pow(cad / 85, 1.48);
  const resFactor =
    18 +
    0.85 * res +
    0.045 * Math.pow(res, 2) +
    0.00028 * Math.pow(res, 3);

  return Math.max(0, Math.round(resFactor * cadFactor));
}

export function computeSpeedMph(watts: number): number {
  if (watts <= 0) return 0;
  // Standard flat indoor cycling aerodynamic estimate
  const mph = Math.pow(watts / 0.34, 1 / 2.68);
  return Math.round(Math.min(45, mph) * 10) / 10;
}

export function computePowerZone(watts: number, ftp: number): PowerZoneDef {
  const safeFtp = Math.max(50, ftp);
  const pct = (watts / safeFtp) * 100;
  if (pct < 55) return POWER_ZONES[0];
  if (pct < 75) return POWER_ZONES[1];
  if (pct < 90) return POWER_ZONES[2];
  if (pct < 105) return POWER_ZONES[3];
  if (pct < 120) return POWER_ZONES[4];
  if (pct < 150) return POWER_ZONES[5];
  return POWER_ZONES[6];
}

export function zoneWattBounds(zone: number, ftp: number): { min: number; max: number | null } {
  const safeFtp = Math.max(50, ftp);
  const def = POWER_ZONES[Math.max(0, Math.min(6, zone - 1))];
  return {
    min: def.minPct === 0 ? 0 : Math.round((safeFtp * def.minPct) / 100),
    max: def.maxPct === null ? null : Math.round((safeFtp * def.maxPct) / 100),
  };
}

export function computeAutoHeartRate(watts: number, ftp: number, maxHr: number): number {
  const rest = 58;
  const effort = Math.min(1.18, Math.max(0, watts / Math.max(50, ftp)));
  const fraction = 0.25 + 0.68 * Math.min(1, effort * 0.88);
  return Math.round(Math.min(maxHr, Math.max(rest, rest + (maxHr - rest) * fraction)));
}

export function formatDuration(totalSeconds: number): string {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export interface UartPacketLine {
  cmd: string;
  label: string;
  rawHex: string;
  decoded: string;
  ts: string;
}

function toAsciiHex(text: string): string {
  return Array.from(text)
    .map((ch) => ch.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0"))
    .join(" ");
}

/**
 * Generates authentic-looking simulated PLTN-RB1V1 UART frames
 * mirroring the 19200-baud 8N1 serial protocol on /dev/ttyMT0.
 */
export function formatUartPackets(
  watts: number,
  cadence: number,
  resistance: number
): UartPacketLine[] {
  const ts = new Date().toLocaleTimeString([], {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const powerStr = String(Math.round(watts * 10)).padStart(4, "0");
  const cadenceStr = String(Math.round(cadence)).padStart(3, "0");
  const resistanceStr = String(Math.round(resistance * 10)).padStart(4, "0");

  return [
    {
      cmd: "0xF5",
      label: "Power",
      rawHex: `F5 → F1 44 ${toAsciiHex(powerStr)}`,
      decoded: `${Math.round(watts)} W`,
      ts,
    },
    {
      cmd: "0xF6",
      label: "Cadence",
      rawHex: `F6 → F1 41 ${toAsciiHex(cadenceStr)}`,
      decoded: `${Math.round(cadence)} RPM`,
      ts,
    },
    {
      cmd: "0xF7",
      label: "Resistance",
      rawHex: `F7 → F1 4A ${toAsciiHex(resistanceStr)}`,
      decoded: `${Math.round(resistance)} %`,
      ts,
    },
  ];
}
