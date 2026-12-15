export type ShowcaseLanguage = "en" | "ta";

export type ShowcaseIconKey =
  | "spark"
  | "rocket"
  | "layers"
  | "settings"
  | "cursor"
  | "runtime";

export interface ShowcaseChapter {
  id: string;
  projectSlug: "atlas" | "marudham" | "tartarus";
  projectNumber: string;
  projectName: string;
  projectTamilName: string;
  chapterCode: string;
  menuLabel: string;
  tamilMenuLabel: string;
  title: string;
  tamilTitle: string;
  description: string;
  tamilDescription: string;
  details: string[];
  tamilDetails: string[];
  image: string;
  imageAlt: string;
  iconKey: ShowcaseIconKey;
  route: `/projects/${string}`;
  repositoryUrl?: string;
}

export interface ShowcaseProjectGroup {
  slug: "atlas" | "marudham" | "tartarus";
  number: string;
  label: string;
  tamilLabel: string;
  chapters: ShowcaseChapter[];
}

export const SHOWCASE_CHAPTERS: ShowcaseChapter[] = [
  {
    id: "atlas-ai-runtime",
    projectSlug: "atlas",
    projectNumber: "01",
    projectName: "ATLAS",
    projectTamilName: "அட்லஸ்",
    chapterCode: "01.A",
    menuLabel: "AI runtime & memory",
    tamilMenuLabel: "AI இயக்கம் & நினைவகம்",
    title: "A desktop AI companion like Jarvis & TARS",
    tamilTitle: "Jarvis & TARS போன்ற டெஸ்க்டாப் AI துணைவர்",
    description:
      "Built in Joshua-zlitch/Atlas-Remake, ATLAS pairs a local LLM runtime abstraction (AI-01 through AI-09) with memory intelligence, planning, tool orchestration, and explicit privacy and learning controls.",
    tamilDescription:
      "Joshua-zlitch/Atlas-Remake தொகுப்பில் உருவான ATLAS, உள்ளூர் LLM அமைப்பு (AI-01–AI-09), நினைவக நுண்ணறிவு, திட்டமிடல் மற்றும் தனியுரிமைக் கட்டுப்பாடுகளை ஒன்றிணைக்கிறது.",
    details: ["TypeScript 98%", "AI-01 → AI-09 runtime", "Privacy & learning controls"],
    tamilDetails: ["TypeScript 98%", "AI-01 → AI-09 இயக்கம்", "தனியுரிமைக் கட்டுப்பாடுகள்"],
    image: "/assets/showcase/atlas-entity.jpg",
    imageAlt:
      "ATLAS AI companion volumetric core representing memory intelligence and local LLM reasoning",
    iconKey: "spark",
    route: "/projects/atlas",
    repositoryUrl: "https://github.com/Joshua-zlitch/Atlas-Remake",
  },
  {
    id: "atlas-desktop-shell",
    projectSlug: "atlas",
    projectNumber: "01",
    projectName: "ATLAS",
    projectTamilName: "அட்லஸ்",
    chapterCode: "01.B",
    menuLabel: "Electron & AT runtime",
    tamilMenuLabel: "Electron & AT அமைப்பு",
    title: "Sandboxed desktop control & v0.1.0 release",
    tamilTitle: "பாதுகாப்பான டெஸ்க்டாப் கட்டுப்பாடு & v0.1.0",
    description:
      "AT-01 through AT-17 unlock workspace management, filesystem ops, terminal execution, and Guardian monitoring inside a strict Electron 34 + React 19 sandbox (contextIsolation, restricted IPC, 80/80 Vitest checks).",
    tamilDescription:
      "AT-01 முதல் AT-17 வரையிலான அமைப்புகள் கோப்பு நிர்வாகம், டெர்மினல் இயக்கம் மற்றும் கார்டியன் கண்காணிப்பை பாதுகாப்பான Electron 34 + React 19 sandbox-இல் இயக்குகின்றன.",
    details: ["Electron 34 + React 19", "80/80 Vitest passing", "Windows x64 NSIS v0.1.0"],
    tamilDetails: ["Electron 34 + React 19", "80/80 Vitest வெற்றி", "Windows x64 NSIS v0.1.0"],
    image: "/assets/showcase/atlas-motion.jpg",
    imageAlt:
      "ATLAS desktop runtime precision glass architecture illustrating sandboxed IPC and system orchestration",
    iconKey: "rocket",
    route: "/projects/atlas",
    repositoryUrl: "https://github.com/Joshua-zlitch/Atlas-Remake",
  },
  {
    id: "marudham-island",
    projectSlug: "marudham",
    projectNumber: "02",
    projectName: "MARUDHAM",
    projectTamilName: "மருதம்",
    chapterCode: "02.A",
    menuLabel: "Aethelgard Island",
    tamilMenuLabel: "ஏதெல்கார்ட் தீவு",
    title: "Homestead survival on Aethelgard",
    tamilTitle: "ஏதெல்கார்ட் தீவில் உயிர்வாழ்வும் விவசாயமும்",
    description:
      "Set along windswept coastal cliffs in Unreal Engine 5, MARUDHAM grounds survival in patient cultivation. Players manage hunger, thirst, and health while working terraced soil through shifting monsoon and harvest cycles.",
    tamilDescription:
      "Unreal Engine 5-இல் கடலோர மலைப்பகுதிகளில் அமைந்துள்ள மருதம், உயிர்வாழ்வை வேளாண்மையுடன் இணைக்கிறது. பசி, தாகம், ஆரோக்கியம் ஆகியவற்றை நிர்வகித்து பருவகாலப் பயிர்களை வளர்க்க வேண்டும்.",
    details: ["Unreal Engine 5", "Seasonal agriculture", "Vitality systems"],
    tamilDetails: ["Unreal Engine 5", "பருவகால வேளாண்மை", "உயிர்வாழ்வு அமைப்பு"],
    image: "/assets/showcase/marudham-island.jpg",
    imageAlt:
      "MARUDHAM coastal island homestead with terraced crops and warm timber farmhouse above misty teal sea cliffs at twilight",
    iconKey: "layers",
    route: "/projects/marudham",
  },
  {
    id: "marudham-systems",
    projectSlug: "marudham",
    projectNumber: "02",
    projectName: "MARUDHAM",
    projectTamilName: "மருதம்",
    chapterCode: "02.B",
    menuLabel: "Sluices & trade",
    tamilMenuLabel: "மதகுகள் & வணிகம்",
    title: "Sluice engineering and harbor trade",
    tamilTitle: "நீர்ப்பாசன மதகுகளும் கடற்கரை வணிகமும்",
    description:
      "Blueprint-driven timber and stone sluice gates let you route highland water across lower terraces before drought sets in. Surplus harvests move down coastal trade routes linking Oakvale, Riverfall, and Cove Point.",
    tamilDescription:
      "மரமும் கல்லும் கொண்ட மதகுகளை இயக்குவதன் மூலம் மலைநீரை கீழ்நில வயல்களுக்குக் கொண்டு செல்லலாம். கூடுதல் விளைச்சலை ஓக்வேல், ரிவர்ஃபால் மற்றும் கோவ் பாயிண்ட் வணிகப் பாதைகளில் பரிமாறலாம்.",
    details: ["Blueprint sluice gates", "Oakvale · Riverfall · Cove Point", "Dynamic economy"],
    tamilDetails: ["மதகு கட்டுப்பாடு", "கிராம வணிகப் பாதைகள்", "உயிர்ப்புப் பொருளாதாரம்"],
    image: "/assets/showcase/marudham-sluice.jpg",
    imageAlt:
      "MARUDHAM timber and stone irrigation sluice gate channeling mountain water down terraced farm plots toward a coastal harbor",
    iconKey: "settings",
    route: "/projects/marudham",
  },
  {
    id: "tartarus-arena",
    projectSlug: "tartarus",
    projectNumber: "03",
    projectName: "PROJECT TARTARUS",
    projectTamilName: "ப்ராஜெக்ட் டார்டரஸ்",
    chapterCode: "03.A",
    menuLabel: "Mount Olympus arena",
    tamilMenuLabel: "மவுண்ட் ஒலிம்பஸ் அரங்கம்",
    title: "Zeus & multi-agent 2.5D pixel workspace",
    tamilTitle: "Zeus & பல-முகவர் 2.5D பிக்சல் பணியிடம்",
    description:
      "In Joshua-zlitch/Project-Tartarus, Zeus orchestrates specialized AI coding agents — Hephaestus, Helios, Hades, Poseidon, Athena, and Hermes — inside a live Phaser 4 2.5D studio with an integrated Atlas Connector Panel.",
    tamilDescription:
      "Joshua-zlitch/Project-Tartarus-இல் Zeus தலைமையில் Hephaestus, Helios, Hades, Poseidon, Athena மற்றும் Hermes ஆகிய AI முகவர்கள் Phaser 4 2.5D அரங்கில் இணைந்து செயல்படுகின்றன.",
    details: ["Phaser 4 + React 19", "Zeus · Hermes · Atlas bridge", "Folder picker & VFX"],
    tamilDetails: ["Phaser 4 + React 19", "Zeus · Hermes · Atlas இணைப்பு", "கோப்புறை தேர்வு & VFX"],
    image: "/assets/showcase/tartarus-workspace.jpg",
    imageAlt:
      "PROJECT TARTARUS 2.5D isometric pixel art workspace with autonomous developer agents at glowing desks and blueprint tables",
    iconKey: "cursor",
    route: "/projects/tartarus",
    repositoryUrl: "https://github.com/Joshua-zlitch/Project-Tartarus",
  },
  {
    id: "tartarus-runtime",
    projectSlug: "tartarus",
    projectNumber: "03",
    projectName: "PROJECT TARTARUS",
    projectTamilName: "ப்ராஜெக்ட் டார்டரஸ்",
    chapterCode: "03.B",
    menuLabel: "Tauri v2 & FastAPI",
    tamilMenuLabel: "Tauri v2 & FastAPI அமைப்பு",
    title: "Native Rust shell & async WebSocket sidecar",
    tamilTitle: "Rust Tauri கட்டமைப்பும் FastAPI WebSockets-உம்",
    description:
      "Combines TypeScript (84.7%), Python (14.2%), and Rust (src-tauri) with a packaged FastAPI WebSocket sidecar (backend/main.py) streaming live task_output terminals, theme engine updates, and Gemini API calls.",
    tamilDescription:
      "TypeScript (84.7%), Python (14.2%) மற்றும் Rust (src-tauri) இணைந்து, FastAPI WebSocket வழியாக நேரடி டெர்மினல் வெளியீட்டையும் Gemini API அழைப்புகளையும் தடையின்றி இயக்குகிறது.",
    details: ["TypeScript 84.7% · Python 14.2%", "Tauri v2 + FastAPI WS", "Live task_output stream"],
    tamilDetails: ["TypeScript 84.7% · Python 14.2%", "Tauri v2 + FastAPI WS", "நேரடி டெர்மினல் ஓட்டம்"],
    image: "/assets/showcase/tartarus-runtime.jpg",
    imageAlt:
      "PROJECT TARTARUS isometric command loft connected by luminous coral and seafoam data conduits across workstations",
    iconKey: "runtime",
    route: "/projects/tartarus",
    repositoryUrl: "https://github.com/Joshua-zlitch/Project-Tartarus",
  },
];

export function groupShowcaseChapters(
  chapters: ShowcaseChapter[] = SHOWCASE_CHAPTERS
): ShowcaseProjectGroup[] {
  const groups: ShowcaseProjectGroup[] = [];
  const bySlug = new Map<string, ShowcaseProjectGroup>();

  for (const chapter of chapters) {
    let group = bySlug.get(chapter.projectSlug);
    if (!group) {
      group = {
        slug: chapter.projectSlug,
        number: chapter.projectNumber,
        label: chapter.projectName,
        tamilLabel: chapter.projectTamilName,
        chapters: [],
      };
      bySlug.set(chapter.projectSlug, group);
      groups.push(group);
    }
    group.chapters.push(chapter);
  }

  return groups;
}

export function findProjectGroupIndexForChapter(
  chapterId: string,
  chapters: ShowcaseChapter[] = SHOWCASE_CHAPTERS
): number {
  const groups = groupShowcaseChapters(chapters);
  return groups.findIndex((group) =>
    group.chapters.some((chapter) => chapter.id === chapterId)
  );
}
