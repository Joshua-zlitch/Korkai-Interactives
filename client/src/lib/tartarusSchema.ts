export interface TartarusToken {
  id: string;
  name: string;
  hex: string;
  role: string;
}

export interface TartarusTypographySpec {
  role: string;
  family: string;
  weights: string;
  usage: string;
}

export interface TartarusGodAgent {
  id: string;
  name: string;
  role: string;
  tamilRole: string;
  state: string;
  color: string;
  secondaryColor: string;
  colorLabel: string;
  sprite: string;
  task: string;
}

export interface TartarusStateRing {
  state: string;
  symbol: string;
  hex: string;
  pulseDurationMs: number;
  cadence: string;
}

export interface TartarusTerminalTheme {
  id: "classic" | "matrix" | "cyberpunk";
  name: string;
  background: string;
  border: string;
  text: string;
  accent: string;
  sampleLine: string;
}

export const TARTARUS_SURFACE_TOKENS: TartarusToken[] = [
  { id: "void", name: "Stratosphere Void", hex: "#0B0F17", role: "Primary app canvas & skybox base" },
  { id: "slab", name: "Obsidian Slab", hex: "#111B30", role: "Circular 2.5D stone arena & consoles" },
  { id: "border", name: "Architectural Slate", hex: "#1E293B", role: "Hairline dock borders & scrollbars" },
  { id: "ink", name: "Starlight Ink", hex: "#F1F5F9", role: "Primary readable foreground copy" },
  { id: "gold", name: "Zeus Command Gold", hex: "#F59E0B", role: "Primary CTA, meander trim & Zeus dispatch" },
  { id: "cyan", name: "Olympus Conduit Cyan", hex: "#22D3EE", role: "Ionic emblem, astrolabe & magnetic docks" },
];

export const TARTARUS_TYPOGRAPHY: TartarusTypographySpec[] = [
  { role: "Display", family: "Outfit", weights: "500 · 600 · 700", usage: "Arena headers, titles & Pantheon callouts" },
  { role: "Interface", family: "Plus Jakarta Sans", weights: "400 · 500 · 600 · 700", usage: "Workspace controls, inspector & modals" },
  { role: "Telemetry", family: "JetBrains Mono", weights: "400 · 500 · 600 · tabular-nums", usage: "Live terminal stream, coordinates & cob/1.0" },
];

export const TARTARUS_PANTHEON_ROSTER: TartarusGodAgent[] = [
  {
    id: "agent-zeus",
    name: "Zeus",
    role: "Orchestrator",
    tamilRole: "முதன்மை ஒருங்கிணைப்பாளர்",
    state: "orchestrating",
    color: "#FEF08A",
    secondaryColor: "#FFFFFF",
    colorLabel: "Electric Gold",
    sprite: "/assets/tartarus/zeus.png",
    task: "Analyzes prompts via Gemini & dispatches specialists",
  },
  {
    id: "agent-athena",
    name: "Athena",
    role: "Conversational / Chat",
    tamilRole: "உரையாடல் & அறிவு",
    state: "reviewing",
    color: "#22D3EE",
    secondaryColor: "#CFFAFE",
    colorLabel: "Cyan",
    sprite: "/assets/tartarus/athena.png",
    task: "Handles conversational queries & architectural reasoning",
  },
  {
    id: "agent-hephaestus",
    name: "Hephaestus",
    role: "Database & Backend",
    tamilRole: "தரவுத்தளம் & பின்தளம்",
    state: "coding",
    color: "#F59E0B",
    secondaryColor: "#FCD34D",
    colorLabel: "Amber",
    sprite: "/assets/tartarus/hephaestus.png",
    task: "Architects SQL schemas, Rust Tauri & Python sidecars",
  },
  {
    id: "agent-helios",
    name: "Helios",
    role: "Frontend",
    tamilRole: "முன்தள வடிவமைப்பு",
    state: "coding",
    color: "#EAB308",
    secondaryColor: "#FDE047",
    colorLabel: "Solar Gold",
    sprite: "/assets/tartarus/helios.png",
    task: "Builds React UI components, CSS & Phaser 4 canvas",
  },
  {
    id: "agent-poseidon",
    name: "Poseidon",
    role: "API & Network",
    tamilRole: "API & வலையமைப்பு",
    state: "moving",
    color: "#38BDF8",
    secondaryColor: "#BAE6FD",
    colorLabel: "Cerulean",
    sprite: "/assets/tartarus/poseidon.png",
    task: "Routes real-time FastAPI WebSocket & REST streams",
  },
  {
    id: "agent-hades",
    name: "Hades",
    role: "Systems & Security",
    tamilRole: "அமைப்பு & பாதுகாப்பு",
    state: "reviewing",
    color: "#A855F7",
    secondaryColor: "#D8B4FE",
    colorLabel: "Void Violet",
    sprite: "/assets/tartarus/hades.png",
    task: "Audits auth boundaries, workspace guards & memory",
  },
  {
    id: "agent-hermes",
    name: "Hermes",
    role: "Messenger & Intel",
    tamilRole: "தூதுவர் & மின்னஞ்சல்",
    state: "reviewing",
    color: "#10B981",
    secondaryColor: "#FCD34D",
    colorLabel: "Emerald-Gold",
    sprite: "/assets/tartarus/hermes.png",
    task: "Syncs IMAP read (SEEN) mail & extracts strategic intel",
  },
];

export const TARTARUS_STATE_RINGS: TartarusStateRing[] = [
  { state: "orchestrating", symbol: "⚡", hex: "#FEF08A", pulseDurationMs: 540, cadence: "Command dispatch" },
  { state: "coding", symbol: "</>", hex: "#34D399", pulseDurationMs: 740, cadence: "Compile & write" },
  { state: "moving", symbol: "»", hex: "#38BDF8", pulseDurationMs: 420, cadence: "Tactical drag lock" },
  { state: "reviewing", symbol: "◈", hex: "#C084FC", pulseDurationMs: 1150, cadence: "Analytical scan" },
  { state: "docks", symbol: "⚓", hex: "#22D3EE", pulseDurationMs: 1800, cadence: "Magnetic throne link" },
  { state: "idle", symbol: "⏸", hex: "#94A3B8", pulseDurationMs: 2600, cadence: "Standby & flex" },
];

export const TARTARUS_TERMINAL_THEMES: TartarusTerminalTheme[] = [
  {
    id: "classic",
    name: "Classic Sanctum",
    background: "#0B0F17",
    border: "#1E293B",
    text: "#F1F5F9",
    accent: "#22D3EE",
    sampleLine: "[ZEUS · cob/1.0] Dispatched Hephaestus + Helios to /workspace",
  },
  {
    id: "matrix",
    name: "Matrix Scanline",
    background: "#020C06",
    border: "#10B981",
    text: "#6EE7B7",
    accent: "#10B981",
    sampleLine: "[HERMES · IMAP] 12 SEEN briefs indexed · 0 mutations permitted",
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk Synth",
    background: "#130524",
    border: "#D946EF",
    text: "#F5D0FE",
    accent: "#FACC15",
    sampleLine: "[POSEIDON · WS] 127.0.0.1:8000 stream locked · 10 FPS skybox",
  },
];

export const TARTARUS_ARENA_SPECS = {
  arenaRadiusPx: 250,
  spriteSizePx: 48,
  protocolVersion: "cob/1.0",
  loopbackHost: "127.0.0.1:3000",
  sidecarPort: 8000,
  skyboxBands: 8,
} as const;
