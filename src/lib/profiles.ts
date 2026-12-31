export interface RiderProfile {
  id: string;
  name: string;
  initials: string;
  accentColor: string;
  ftp: number;
  maxHr: number;
  weeklyGoalMinutes: number;
}

export interface SavedRide {
  id: string;
  riderId: string;
  dateIso: string;
  title: string;
  mode: "just-ride" | "workout" | "media";
  durationSec: number;
  totalKj: number;
  avgWatts: number;
  maxWatts: number;
  avgCadence: number;
  avgResistance: number;
  avgHr: number;
  distanceMi: number;
  calories: number;
  zoneSeconds: [number, number, number, number, number, number, number];
  powerSamples: number[];
}

const PROFILES_KEY = "veloos.profiles.v1";
const RIDES_KEY = "veloos.rides.v1";
const ACTIVE_RIDER_KEY = "veloos.activeRider.v1";

function daysAgoIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

export const DEFAULT_PROFILES: RiderProfile[] = [
  {
    id: "rider-1",
    name: "Alex",
    initials: "AL",
    accentColor: "#0A84FF",
    ftp: 225,
    maxHr: 186,
    weeklyGoalMinutes: 150,
  },
  {
    id: "rider-2",
    name: "Jordan",
    initials: "JO",
    accentColor: "#FF375F",
    ftp: 165,
    maxHr: 184,
    weeklyGoalMinutes: 120,
  },
];

export const DEFAULT_RIDES: SavedRide[] = [
  {
    id: "ride_p_1",
    riderId: "rider-1",
    dateIso: daysAgoIso(1),
    title: "Sweet Spot Intervals",
    mode: "workout",
    durationSec: 1800,
    totalKj: 342,
    avgWatts: 190,
    maxWatts: 268,
    avgCadence: 86,
    avgResistance: 49,
    avgHr: 154,
    distanceMi: 10.6,
    calories: 382,
    zoneSeconds: [240, 420, 480, 560, 100, 0, 0],
    powerSamples: [105, 118, 130, 155, 178, 192, 185, 145, 212, 224, 218, 229, 148, 216, 226, 232, 220, 160, 152, 112],
  },
  {
    id: "ride_p_2",
    riderId: "rider-1",
    dateIso: daysAgoIso(3),
    title: "Just Ride · YouTube",
    mode: "media",
    durationSec: 1620,
    totalKj: 248,
    avgWatts: 153,
    maxWatts: 210,
    avgCadence: 84,
    avgResistance: 44,
    avgHr: 141,
    distanceMi: 8.8,
    calories: 277,
    zoneSeconds: [210, 960, 390, 60, 0, 0, 0],
    powerSamples: [95, 125, 148, 152, 160, 155, 168, 175, 162, 158, 165, 170, 160, 150, 145, 120],
  },
  {
    id: "ride_p_3",
    riderId: "rider-1",
    dateIso: daysAgoIso(5),
    title: "HIIT Climbs",
    mode: "workout",
    durationSec: 1200,
    totalKj: 229,
    avgWatts: 191,
    maxWatts: 342,
    avgCadence: 79,
    avgResistance: 53,
    avgHr: 162,
    distanceMi: 6.9,
    calories: 264,
    zoneSeconds: [260, 220, 140, 140, 260, 140, 40],
    powerSamples: [100, 112, 248, 118, 265, 122, 312, 142, 262, 120, 338, 108],
  },
  {
    id: "ride_w_1",
    riderId: "rider-2",
    dateIso: daysAgoIso(1),
    title: "Endurance Base",
    mode: "workout",
    durationSec: 1200,
    totalKj: 146,
    avgWatts: 122,
    maxWatts: 164,
    avgCadence: 85,
    avgResistance: 41,
    avgHr: 138,
    distanceMi: 6.3,
    calories: 168,
    zoneSeconds: [180, 660, 310, 50, 0, 0, 0],
    powerSamples: [72, 88, 108, 116, 122, 126, 138, 144, 140, 120, 118, 114, 82],
  },
  {
    id: "ride_w_2",
    riderId: "rider-2",
    dateIso: daysAgoIso(4),
    title: "Just Ride · Netflix",
    mode: "media",
    durationSec: 1800,
    totalKj: 198,
    avgWatts: 110,
    maxWatts: 152,
    avgCadence: 82,
    avgResistance: 39,
    avgHr: 132,
    distanceMi: 8.9,
    calories: 224,
    zoneSeconds: [360, 1180, 260, 0, 0, 0, 0],
    powerSamples: [68, 92, 106, 112, 115, 118, 122, 114, 110, 126, 118, 108, 104, 78],
  },
  {
    id: "ride_w_3",
    riderId: "rider-2",
    dateIso: daysAgoIso(6),
    title: "Recovery Spin",
    mode: "workout",
    durationSec: 900,
    totalKj: 76,
    avgWatts: 84,
    maxWatts: 112,
    avgCadence: 83,
    avgResistance: 34,
    avgHr: 118,
    distanceMi: 4.1,
    calories: 92,
    zoneSeconds: [540, 360, 0, 0, 0, 0, 0],
    powerSamples: [62, 74, 84, 92, 95, 90, 88, 84, 72],
  },
];

export function loadProfiles(): RiderProfile[] {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (!raw) return DEFAULT_PROFILES;
    const parsed = JSON.parse(raw) as RiderProfile[];
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_PROFILES;
    return parsed.map((p) => {
      const lower = (p.accentColor ?? "").toLowerCase();
      if (lower === "#5e5ce6") return { ...p, accentColor: "#0A84FF" };
      if (lower === "#ff6482") return { ...p, accentColor: "#FF375F" };
      return p;
    });
  } catch {
    return DEFAULT_PROFILES;
  }
}

export function saveProfiles(profiles: RiderProfile[]) {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadRides(): SavedRide[] {
  try {
    const raw = localStorage.getItem(RIDES_KEY);
    if (!raw) return DEFAULT_RIDES;
    const parsed = JSON.parse(raw) as SavedRide[];
    return Array.isArray(parsed) ? parsed : DEFAULT_RIDES;
  } catch {
    return DEFAULT_RIDES;
  }
}

export function saveRides(rides: SavedRide[]) {
  try {
    localStorage.setItem(RIDES_KEY, JSON.stringify(rides));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadActiveRiderId(profiles: RiderProfile[]): string {
  try {
    const id = localStorage.getItem(ACTIVE_RIDER_KEY);
    if (id && profiles.some((p) => p.id === id)) return id;
  } catch {
    // Ignore
  }
  return profiles[0]?.id ?? "rider-1";
}

export function saveActiveRiderId(id: string) {
  try {
    localStorage.setItem(ACTIVE_RIDER_KEY, id);
  } catch {
    // Ignore
  }
}

export function formatRelativeDate(dateIso: string): string {
  const date = new Date(dateIso);
  const diffDays = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}
