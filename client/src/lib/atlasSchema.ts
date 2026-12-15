export interface AtlasSurfaceToken {
  id: string;
  name: string;
  oklch: string;
  hex: string;
  role: string;
}

export interface AtlasTypographySpec {
  role: string;
  family: string;
  spec: string;
  usage: string;
}

export type AtlasOrbStateId = "idle" | "listening" | "thinking" | "speaking" | "processing";

export interface AtlasOrbStateSpec {
  id: AtlasOrbStateId;
  label: string;
  tamilLabel: string;
  oklch: string;
  hex: string;
  softHex: string;
  breatheCycle: string;
  ringSpinSec: number;
  channels: string[];
  meaning: string;
}

export interface AtlasUxContract {
  code: string;
  title: string;
  responsibility: string;
}

export const ATLAS_ORB_ASSET = "/assets/atlas/orb.png";

export const ATLAS_SURFACE_TOKENS: AtlasSurfaceToken[] = [
  { id: "background", name: "Indigo Obsidian", oklch: "oklch(0.18 0.017 265)", hex: "#0E111A", role: "App shell canvas & glass backdrop" },
  { id: "surface", name: "Smoked Glass", oklch: "oklch(0.223 0.019 266)", hex: "#181C28", role: "Cards, context panels & popovers" },
  { id: "surface2", name: "Elevated Slate", oklch: "oklch(0.28 0.024 266)", hex: "#242A3B", role: "Secondary surfaces & active hover" },
  { id: "primary", name: "Electric Cobalt", oklch: "oklch(0.667 0.164 262.5)", hex: "#4F8BFF", role: "Primary actions, focus ring & glow" },
  { id: "accentSoft", name: "Periwinkle Rim", oklch: "oklch(0.769 0.115 258)", hex: "#8EB8FF", role: "Orb eye glow & specular glass rim" },
  { id: "success", name: "Verified Emerald", oklch: "oklch(0.812 0.176 158)", hex: "#3EE09A", role: "80/80 verification & healthy nodes" },
  { id: "warning", name: "Guardian Amber", oklch: "oklch(0.847 0.144 85)", hex: "#F5C542", role: "AT-07 Guardian warnings & caution" },
  { id: "danger", name: "Permission Rose", oklch: "oklch(0.687 0.176 12)", hex: "#F25C78", role: "AT-16 denial & critical error state" },
];

export const ATLAS_TYPOGRAPHY: AtlasTypographySpec[] = [
  { role: "Display", family: "Sora", spec: "letter-spacing: -0.02em", usage: "App shell titles, page headers & Atlas identity" },
  { role: "Interface", family: "Manrope", spec: "antialiased · calm contrast", usage: "Conversation threads, panels & settings copy" },
  { role: "Motion & Glass", family: "--ease-calm", spec: "cubic-bezier(0.22, 0.8, 0.28, 1) · 18px radius", usage: "160° gradient glass panels & 0.35s hover lift" },
];

export const ATLAS_ORB_STATES: AtlasOrbStateSpec[] = [
  {
    id: "idle",
    label: "Idle",
    tamilLabel: "அமைதி நிலை",
    oklch: "oklch(0.623 0.214 259.8)",
    hex: "#3B82F6",
    softHex: "#93C5FD",
    breatheCycle: "9s",
    ringSpinSec: 0,
    channels: ["Organic 3–5s blink", "Calm core glow (0.72)"],
    meaning: "Companion at rest on desktop, ready for voice or prompt input.",
  },
  {
    id: "listening",
    label: "Listening",
    tamilLabel: "கேட்கும் நிலை",
    oklch: "oklch(0.79 0.108 226)",
    hex: "#56CCF2",
    softHex: "#BAE6FD",
    breatheCycle: "3.4s",
    ringSpinSec: 0,
    channels: ["Acoustic waves", "Saturn ring pulse", "Ring particles"],
    meaning: "AT-14 voice & input capture active with live acoustic feedback.",
  },
  {
    id: "thinking",
    label: "Thinking",
    tamilLabel: "சிந்தனை நிலை",
    oklch: "oklch(0.723 0.168 295)",
    hex: "#A77BFF",
    softHex: "#DDD6FE",
    breatheCycle: "7s",
    ringSpinSec: 26,
    channels: ["26s Saturn sweep", "Floating particles", "Orbit travel"],
    meaning: "AI-04 memory retrieval & AI-05 multi-step planning in progress.",
  },
  {
    id: "speaking",
    label: "Speaking",
    tamilLabel: "பேசும் நிலை",
    oklch: "oklch(0.623 0.214 259.8)",
    hex: "#3B82F6",
    softHex: "#93C5FD",
    breatheCycle: "1.9s",
    ringSpinSec: 34,
    channels: ["Concentric ripples", "34s ring sweep", "Talk cadence"],
    meaning: "Delivering verified response without interrupting blink cycles.",
  },
  {
    id: "processing",
    label: "Processing",
    tamilLabel: "செயல்பாட்டு நிலை",
    oklch: "oklch(0.769 0.166 70.1)",
    hex: "#F59E0B",
    softHex: "#FDE68A",
    breatheCycle: "5s",
    ringSpinSec: 7,
    channels: ["7s fast ring flare", "Peak glow (1.2)", "Tool execution"],
    meaning: "AI-06 tool orchestration & sandboxed AT-01→17 desktop execution.",
  },
];

export const ATLAS_PIPELINE_STAGES = [
  "User Input",
  "Understanding",
  "Context",
  "Planning",
  "Tool Execution",
  "Verification",
  "Response",
] as const;

export const ATLAS_UX_CONTRACTS: AtlasUxContract[] = [
  { code: "UX-01", title: "App Shell", responsibility: "Frameless Electron TitleBar, Sidebar navigation & smoked-glass workspace layout" },
  { code: "UX-02", title: "Interaction System", responsibility: "Permission approval prompts (AT-16), command input & keyboard accessibility" },
  { code: "UX-03", title: "State Visualization", responsibility: "Honest runtime-driven Orb & Guardian states with zero fake progress" },
  { code: "UX-04", title: "Context Presentation", responsibility: "Right-hand ContextPanel explaining memory, files & active tool scope" },
];
