export type EngineLanguage = "en" | "ta";

export type EngineSkillId =
  | "games"
  | "ai"
  | "shaders"
  | "fullstack"
  | "hardware";

export interface EngineSkillBlueprint {
  code: string;
  label: string;
  tamilLabel: string;
  detail: string;
  tamilDetail: string;
}

export interface EngineSkillProjectLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface EngineSkill {
  id: EngineSkillId;
  index: string;
  name: string;
  tamilName: string;
  task: string;
  tamilTask: string;
  domain: string;
  tamilDomain: string;
  color: string;
  headline: string;
  tamilHeadline: string;
  summary: string;
  tamilSummary: string;
  stack: string[];
  blueprints: EngineSkillBlueprint[];
  projects: EngineSkillProjectLink[];
  coordinates: string;
  diagramLabel: string;
}

export interface RelayAgentOption {
  id: EngineSkillId;
  name: string;
  task: string;
  color: string;
}

export const ENGINE_SKILLS: EngineSkill[] = [
  {
    id: "games",
    index: "01",
    name: "Game & Worlds",
    tamilName: "விளையாட்டு உலகம்",
    task: "UE5 · Phaser 4 · C++",
    tamilTask: "UE5 · Phaser 4 · C++",
    domain: "SYSTEMIC SIMULATION",
    tamilDomain: "அமைப்புசார் உருவகப்படுத்துதல்",
    color: "#54d4b6",
    headline: "Tactile worlds driven by real rules.",
    tamilHeadline: "உண்மை விதிகளால் இயங்கும் உயிர்ப்பான உலகங்கள்.",
    summary:
      "From gravity-fed river sluice hydraulics and Umblachery bull puddling in Unreal Engine 5 to 2.5D circular pixel arenas in Phaser 4, every mechanic reacts to physical state, timing, and player intent.",
    tamilSummary:
      "Unreal Engine 5-இல் தலைவாய் மதகு நீர்ப்பாசனம் மற்றும் உம்பளச்சேரி காளை சேறடித்தல் முதல் Phaser 4 2.5D பிக்சல் அரங்கம் வரை, ஒவ்வொரு இயக்கமும் இயற்பியல் நிலையும் காலச்சுழற்சியும் கொண்டு செயல்படுகிறது.",
    stack: ["Unreal Engine 5", "Blueprints", "C++", "Phaser 4", "Physics Loops"],
    blueprints: [
      {
        code: "HYDRAULICS",
        label: "Thalaivai Sluice Flow",
        tamilLabel: "தலைவாய் மதகு ஓட்டம்",
        detail: "Calibrated river intake valves, Murai turns, and earthen bund patrols.",
        tamilDetail: "தும்புக்கல் வால்வுகள், முறை நீர் சுழற்சி மற்றும் வரப்புப் பராமரிப்பு.",
      },
      {
        code: "SEASONS",
        label: "Four Tamil Crop Cycles",
        tamilLabel: "நான்கு தமிழ் பருவங்கள்",
        detail: "Sornavari, Kuruvai, Samba, and Thai rhythms with heritage seed strains.",
        tamilDetail: "சொர்ணவாரி, குறுவை, சம்பா மற்றும் தை பருவங்களில் பாரம்பரிய நெல் வளர்ப்பு.",
      },
      {
        code: "ARENA",
        label: "2.5D Sanctum Engine",
        tamilLabel: "2.5D அரங்க இயந்திரம்",
        detail: "Circular basalt arena with 48px pixel sprites and pulse-coded state rings.",
        tamilDetail: "48px பிக்சல் உருவங்களும் நிலை வளையங்களும் கொண்ட வட்ட அரங்கம்.",
      },
    ],
    projects: [
      { label: "Explore Marudham", href: "/projects/marudham" },
      { label: "Explore Project Tartarus", href: "/projects/tartarus" },
    ],
    coordinates: "10°48′N  78°41′E",
    diagramLabel: "FIG. 03.A / WORLD SYSTEMS",
  },
  {
    id: "ai",
    index: "02",
    name: "AI & Agents",
    tamilName: "AI & முகவர்கள்",
    task: "LLM · Gemini · FastAPI",
    tamilTask: "LLM · Gemini · FastAPI",
    domain: "AUTONOMOUS RUNTIMES",
    tamilDomain: "தன்னாட்சி இயக்க அமைப்புகள்",
    color: "#a689ff",
    headline: "Multi-agent minds with strict guardrails.",
    tamilHeadline: "பாதுகாப்பான வரம்புகளுடன் கூடிய AI முகவர்கள்.",
    summary:
      "Designing local-first LLM abstractions, memory intelligence, and multi-agent WebSocket orchestration where specialized agents collaborate visibly while staying locked inside sandboxed workspace boundaries.",
    tamilSummary:
      "உள்ளூர் LLM கட்டமைப்பு, நினைவக நுண்ணறிவு மற்றும் FastAPI WebSocket ஒருங்கிணைப்பு மூலம் சிறப்பு AI முகவர்களைப் பாதுகாப்பான பணியிட வரம்புகளுக்குள் இயக்குகிறோம்.",
    stack: ["Gemini API", "Local LLM", "Python", "FastAPI", "WebSockets"],
    blueprints: [
      {
        code: "RUNTIME",
        label: "5-State Orb Intelligence",
        tamilLabel: "5-நிலை Orb நுண்ணறிவு",
        detail: "Honest visual state transitions across Idle, Listening, Thinking, and Speaking.",
        tamilDetail: "Idle, Listening, Thinking, Speaking ஆகிய நிலைகளில் நேரடி காட்சித் தொடர்பு.",
      },
      {
        code: "PANTHEON",
        label: "7-Agent Orchestration",
        tamilLabel: "7-முகவர் ஒருங்கிணைப்பு",
        detail: "Zeus dispatches specialist coding, research, and mail-context agents over WS.",
        tamilDetail: "WebSocket வழியாக சிறப்பு குறியீடு மற்றும் ஆராய்ச்சி முகவர்களை ஒருங்கிணைத்தல்.",
      },
      {
        code: "SECURITY",
        label: "Sandboxed Boundaries",
        tamilLabel: "பாதுகாப்பு வரம்புகள்",
        detail: "Restricted IPC, prompt-injection guards, and loopback-only cob/1.0 sync.",
        tamilDetail: "வரையறுக்கப்பட்ட IPC மற்றும் loopback-மட்டும் cob/1.0 இணைப்பு.",
      },
    ],
    projects: [
      { label: "Explore Atlas", href: "/projects/atlas" },
      { label: "Explore Project Tartarus", href: "/projects/tartarus" },
    ],
    coordinates: "13.08°N  80.28°E",
    diagramLabel: "FIG. 03.B / AGENT RUNTIME",
  },
  {
    id: "shaders",
    index: "03",
    name: "Shaders & VFX",
    tamilName: "ஷேடர் & VFX",
    task: "GLSL · HLSL · WebGL",
    tamilTask: "GLSL · HLSL · WebGL",
    domain: "REAL-TIME GRAPHICS",
    tamilDomain: "நிகழ்நேர வரைகலை",
    color: "#ec7354",
    headline: "Crisp pixels, GPU math, and tactile motion.",
    tamilHeadline: "துல்லியமான GPU கணிதமும் உயிர்ப்பான இயக்கமும்.",
    summary:
      "Building real-time fragment pipelines, AI-assisted shader porting tools across Godot, Unity URP, and Unreal, plus responsive particle fields and spring-coupled interactive typography that runs smoothly on PC and mobile.",
    tamilSummary:
      "Godot, Unity URP மற்றும் Unreal ஷேடர் பிழைதிருத்தும் கருவிகள், நிகழ்நேர GPU துகள்கள் மற்றும் PC, மொபைல் இரண்டிலும் சீராக இயங்கும் ஸ்பிரிங் அனிமேஷன்கள்.",
    stack: ["GLSL", "HLSL", "Godot .gdshader", "Unity URP", "Unreal .usf"],
    blueprints: [
      {
        code: "PORTING",
        label: "Cross-Engine Shader IDE",
        tamilLabel: "பல-இயந்திர ஷேடர் IDE",
        detail: "Diagnose, repair, and convert shader graphs between Godot, URP, and HLSL.",
        tamilDetail: "Godot, URP மற்றும் HLSL ஷேடர்களை ஆராய்ந்து துல்லியமாக மாற்றும் கருவி.",
      },
      {
        code: "FIELDS",
        label: "AeroShard Depth Ribbons",
        tamilLabel: "முப்பரிமாணத் துகள் அலைகள்",
        detail: "Adaptive DPR-scaled crystal ribbons with zero-idle pausing offscreen.",
        tamilDetail: "திரைக்கு வெளியே ஓய்வெடுக்கும் திறன் கொண்ட DPR-தகுந்த காட்சி அலைகள்.",
      },
      {
        code: "MOTION",
        label: "Kinetic Spring Canvas",
        tamilLabel: "ஸ்பிரிங் எழுத்து இயக்கம்",
        detail: "Sub-stepped physics drag, cross-row glyph swaps, and combo trajectories.",
        tamilDetail: "சுதந்திரமாக இழுத்து இடமாற்றக்கூடிய ஸ்பிரிங் எழுத்துரு இயந்திரம்.",
      },
    ],
    projects: [
      { label: "Open Shader Medic", href: "https://shadermedic.vercel.app/", external: true },
      { label: "Shader Medic Repo", href: "https://github.com/Joshua-zlitch/Shader_Medic", external: true },
    ],
    coordinates: "11°01′N  76°57′E",
    diagramLabel: "FIG. 03.C / GRAPHICS LAB",
  },
  {
    id: "fullstack",
    index: "04",
    name: "Full-Stack & Apps",
    tamilName: "முழு-அடுக்கு & செயலிகள்",
    task: "React 19 · TS · Desktop",
    tamilTask: "React 19 · TS · Desktop",
    domain: "WEB & NATIVE SHELLS",
    tamilDomain: "இணையம் & டெஸ்க்டாப் செயலிகள்",
    color: "#7fa8ff",
    headline: "Editorial interfaces shipped as real software.",
    tamilHeadline: "வலிமையான மென்பொருளாக வெளிவரும் வடிவமைப்புகள்.",
    summary:
      "End-to-end delivery from TypeScript architecture and OKLCH design systems to storefront auth, order workflows, and hardened Electron 34 or Rust Tauri v2 desktop builds tested for reliability.",
    tamilSummary:
      "TypeScript கட்டமைப்பு, OKLCH வடிவமைப்பு அமைப்புகள், வணிக வலைத்தளங்கள் மற்றும் Electron 34 / Rust Tauri v2 டெஸ்க்டாப் செயலிகளை முழுமையாக உருவாக்குகிறோம்.",
    stack: ["TypeScript", "React 19", "Electron 34", "Tauri v2", "Rust / Node"],
    blueprints: [
      {
        code: "DESIGN",
        label: "OKLCH & Type Systems",
        tamilLabel: "OKLCH & எழுத்துரு அமைப்பு",
        detail: "High-contrast dark palettes, bilingual Tamil/English pairings, zero clutter.",
        tamilDetail: "தமிழ் மற்றும் ஆங்கிலத்திற்கான தெளிவான வண்ணம் மற்றும் எழுத்துரு அமைப்பு.",
      },
      {
        code: "DESKTOP",
        label: "Electron & Tauri Shells",
        tamilLabel: "Electron & Tauri கட்டமைப்பு",
        detail: "Packaged Windows NSIS builds and Rust sidecar processes with Vitest suites.",
        tamilDetail: "சோதிக்கப்பட்ட Windows தொகுப்புகள் மற்றும் Rust துணை இயக்கிகள்.",
      },
      {
        code: "WEB",
        label: "Commerce & Choreography",
        tamilLabel: "வணிகத் தளங்களும் இயக்கமும்",
        detail: "Scroll-driven retail showcases, sign-in flows, carts, and admin portals.",
        tamilDetail: "வாடிக்கையாளர் உள்நுழைவு, கூடை மற்றும் நிர்வாகப் பலகை வசதிகள்.",
      },
    ],
    projects: [
      { label: "Open CookeByte", href: "https://cooke-byte-portfolio.vercel.app/", external: true },
      { label: "Open Creamy Scroll Story", href: "https://creamy-scroll-story.vercel.app/", external: true },
    ],
    coordinates: "10°27′N  77°31′E",
    diagramLabel: "FIG. 03.D / APP ARCHITECTURE",
  },
  {
    id: "hardware",
    index: "05",
    name: "Hardware & IoT",
    tamilName: "வன்பொருள் & IoT",
    task: "ESP32 · GSM · Bridges",
    tamilTask: "ESP32 · GSM · Bridges",
    domain: "EMBEDDED ENGINEERING",
    tamilDomain: "உட்பொதிக்கப்பட்ட பொறியியல்",
    color: "#f4b06e",
    headline: "Software that reaches out and moves iron.",
    tamilHeadline: "உண்மையான வன்பொருளை இயக்கும் மென்பொருள்.",
    summary:
      "Bridging code with physical electronics through custom ESP32 power regulators, standalone GSM motor starters designed for agricultural reliability, and strict loopback IPC bridges for desktop tooling.",
    tamilSummary:
      "தனிப்பயன் ESP32 மின்சாரக் கட்டுப்படுத்திகள், வேளாண்மைக்கான GSM மோட்டார் ஸ்டார்ட்டர்கள் மற்றும் பாதுகாப்பான loopback இணைப்புகள் மூலம் மென்பொருளை வன்பொருளுடன் இணைக்கிறோம்.",
    stack: ["ESP32", "GSM Modules", "Embedded C", "Power Control", "cob/1.0"],
    blueprints: [
      {
        code: "POWER",
        label: "ESP32 Custom Regulators",
        tamilLabel: "ESP32 மின் கட்டுப்படுத்தி",
        detail: "Stable voltage regulation and resilient telemetry links built for field use.",
        tamilDetail: "களப் பயன்பாட்டிற்கேற்ற நிலையான மின் கட்டுப்பாடும் சிக்னல் இணைப்பும்.",
      },
      {
        code: "CONTROL",
        label: "GSM Motor Starters",
        tamilLabel: "GSM மோட்டார் ஸ்டார்ட்டர்",
        detail: "Standalone remote switching built to survive rural grid fluctuations.",
        tamilDetail: "கிராமப்புற மின் மாற்றங்களைத் தாங்கி இயங்கும் தொலைதூர மோட்டார் கட்டுப்பாடு.",
      },
      {
        code: "BRIDGE",
        label: "Loopback Protocol Bus",
        tamilLabel: "பாதுகாப்பான தகவல் பாலம்",
        detail: "Handshake-verified 127.0.0.1 channels connecting local daemons safely.",
        tamilDetail: "உள்ளூர் சேவைகளைப் பாதுகாப்பாக இணைக்கும் 127.0.0.1 தகவல் தொடர்பு.",
      },
    ],
    projects: [
      { label: "Explore Atlas", href: "/projects/atlas" },
      { label: "Explore Project Tartarus", href: "/projects/tartarus" },
    ],
    coordinates: "10°47′N  78°42′E",
    diagramLabel: "FIG. 03.E / EMBEDDED NODE",
  },
];

export function toRelayAgents(
  skills: ReadonlyArray<EngineSkill> = ENGINE_SKILLS,
  language: EngineLanguage = "en"
): RelayAgentOption[] {
  return skills.map((skill) => ({
    id: skill.id,
    name: language === "ta" ? skill.tamilName : skill.name,
    task: language === "ta" ? skill.tamilTask : skill.task,
    color: skill.color,
  }));
}

export function getEngineSkillById(
  id: string | null | undefined,
  skills: ReadonlyArray<EngineSkill> = ENGINE_SKILLS
): EngineSkill {
  const match = skills.find((skill) => skill.id === id);
  return match ?? skills[0];
}
