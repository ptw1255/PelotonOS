export interface WorkoutBlock {
  label: string;
  durationSec: number;
  targetZone: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  targetCadence: [number, number];
  targetResistance: [number, number];
}

export interface StructuredWorkout {
  id: string;
  title: string;
  subtitle: string;
  focus: string;
  durationSec: number;
  blocks: WorkoutBlock[];
}

export const WORKOUTS: StructuredWorkout[] = [
  {
    id: "endurance-20",
    title: "Endurance Base",
    subtitle: "Steady aerobic ride across Z2 & Z3",
    focus: "Z2–Z3",
    durationSec: 20 * 60,
    blocks: [
      { label: "Warm Up", durationSec: 180, targetZone: 1, targetCadence: [80, 90], targetResistance: [30, 36] },
      { label: "Endurance Cruise", durationSec: 360, targetZone: 2, targetCadence: [82, 92], targetResistance: [38, 44] },
      { label: "Tempo Lift", durationSec: 240, targetZone: 3, targetCadence: [80, 88], targetResistance: [44, 50] },
      { label: "Endurance Cruise", durationSec: 240, targetZone: 2, targetCadence: [84, 92], targetResistance: [38, 44] },
      { label: "Cool Down", durationSec: 180, targetZone: 1, targetCadence: [72, 82], targetResistance: [28, 34] },
    ],
  },
  {
    id: "sweet-spot-30",
    title: "Sweet Spot Intervals",
    subtitle: "Build FTP with crisp Z3–Z4 efforts",
    focus: "Z2–Z4",
    durationSec: 30 * 60,
    blocks: [
      { label: "Warm Up", durationSec: 240, targetZone: 1, targetCadence: [80, 90], targetResistance: [30, 38] },
      { label: "Build 1", durationSec: 300, targetZone: 3, targetCadence: [80, 90], targetResistance: [45, 52] },
      { label: "Recover", durationSec: 120, targetZone: 2, targetCadence: [78, 86], targetResistance: [34, 40] },
      { label: "Threshold Push", durationSec: 300, targetZone: 4, targetCadence: [78, 86], targetResistance: [50, 56] },
      { label: "Recover", durationSec: 120, targetZone: 2, targetCadence: [78, 86], targetResistance: [34, 40] },
      { label: "Threshold Push", durationSec: 300, targetZone: 4, targetCadence: [78, 86], targetResistance: [50, 56] },
      { label: "Steady Finish", durationSec: 240, targetZone: 2, targetCadence: [82, 90], targetResistance: [38, 44] },
      { label: "Cool Down", durationSec: 180, targetZone: 1, targetCadence: [70, 80], targetResistance: [26, 32] },
    ],
  },
  {
    id: "hiit-climbs-20",
    title: "HIIT Climbs",
    subtitle: "Short heavy surges & crisp recoveries",
    focus: "Z2–Z6",
    durationSec: 20 * 60,
    blocks: [
      { label: "Warm Up", durationSec: 240, targetZone: 1, targetCadence: [80, 90], targetResistance: [30, 38] },
      { label: "Climb Surge 1", durationSec: 90, targetZone: 5, targetCadence: [68, 76], targetResistance: [56, 62] },
      { label: "Easy Spin", durationSec: 90, targetZone: 1, targetCadence: [78, 88], targetResistance: [30, 36] },
      { label: "Climb Surge 2", durationSec: 90, targetZone: 5, targetCadence: [68, 76], targetResistance: [58, 64] },
      { label: "Easy Spin", durationSec: 90, targetZone: 1, targetCadence: [78, 88], targetResistance: [30, 36] },
      { label: "Max Attack", durationSec: 60, targetZone: 6, targetCadence: [72, 82], targetResistance: [60, 68] },
      { label: "Recovery", durationSec: 120, targetZone: 2, targetCadence: [80, 88], targetResistance: [34, 40] },
      { label: "Climb Surge 3", durationSec: 90, targetZone: 5, targetCadence: [68, 76], targetResistance: [58, 64] },
      { label: "Easy Spin", durationSec: 90, targetZone: 1, targetCadence: [78, 88], targetResistance: [30, 36] },
      { label: "Final Sprint", durationSec: 60, targetZone: 6, targetCadence: [85, 98], targetResistance: [54, 62] },
      { label: "Cool Down", durationSec: 180, targetZone: 1, targetCadence: [70, 80], targetResistance: [26, 32] },
    ],
  },
  {
    id: "recovery-15",
    title: "Recovery Spin",
    subtitle: "Gentle leg flush to stay loose",
    focus: "Z1–Z2",
    durationSec: 15 * 60,
    blocks: [
      { label: "Easy Start", durationSec: 240, targetZone: 1, targetCadence: [78, 86], targetResistance: [28, 34] },
      { label: "Light Spin", durationSec: 420, targetZone: 2, targetCadence: [82, 90], targetResistance: [34, 40] },
      { label: "Cool Down", durationSec: 240, targetZone: 1, targetCadence: [72, 82], targetResistance: [26, 32] },
    ],
  },
];

export interface ActiveBlockState {
  block: WorkoutBlock;
  index: number;
  totalBlocks: number;
  elapsedInBlock: number;
  remainingInBlock: number;
  nextBlock: WorkoutBlock | null;
}

export function getActiveBlock(
  workout: StructuredWorkout,
  elapsedSec: number
): ActiveBlockState {
  let acc = 0;
  for (let i = 0; i < workout.blocks.length; i++) {
    const b = workout.blocks[i];
    if (elapsedSec < acc + b.durationSec || i === workout.blocks.length - 1) {
      const elapsedInBlock = Math.max(0, Math.min(b.durationSec, elapsedSec - acc));
      return {
        block: b,
        index: i,
        totalBlocks: workout.blocks.length,
        elapsedInBlock,
        remainingInBlock: Math.max(0, b.durationSec - elapsedInBlock),
        nextBlock: workout.blocks[i + 1] ?? null,
      };
    }
    acc += b.durationSec;
  }
  const last = workout.blocks[workout.blocks.length - 1];
  return {
    block: last,
    index: workout.blocks.length - 1,
    totalBlocks: workout.blocks.length,
    elapsedInBlock: last.durationSec,
    remainingInBlock: 0,
    nextBlock: null,
  };
}

export type MediaAppId = "appletv" | "youtube" | "netflix" | "spotify";

export interface MediaAppDef {
  id: MediaAppId;
  name: string;
  tagline: string;
  accent: string;
  bgGradient: string;
}

export const MEDIA_APPS: MediaAppDef[] = [
  {
    id: "appletv",
    name: "Apple TV+",
    tagline: "Up Next & Originals",
    accent: "#f5f5f7",
    bgGradient: "linear-gradient(145deg, rgba(255,255,255,0.16) 0%, rgba(10,132,255,0.10) 48%, rgba(255,255,255,0.04) 100%)",
  },
  {
    id: "youtube",
    name: "YouTube",
    tagline: "SmartTube · Ad-free",
    accent: "#ff453a",
    bgGradient: "linear-gradient(145deg, rgba(255,69,58,0.22) 0%, rgba(255,255,255,0.04) 100%)",
  },
  {
    id: "netflix",
    name: "Netflix",
    tagline: "Shows & movies",
    accent: "#e50914",
    bgGradient: "linear-gradient(145deg, rgba(229,9,20,0.22) 0%, rgba(255,255,255,0.04) 100%)",
  },
  {
    id: "spotify",
    name: "Spotify",
    tagline: "Ride playlists",
    accent: "#30d158",
    bgGradient: "linear-gradient(145deg, rgba(48,209,88,0.22) 0%, rgba(255,255,255,0.04) 100%)",
  },
];
