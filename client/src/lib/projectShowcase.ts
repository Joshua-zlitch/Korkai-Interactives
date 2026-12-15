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
  designBoardUrl?: string;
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
    id: "marudham-oasis",
    projectSlug: "marudham",
    projectNumber: "02",
    projectName: "MARUDHAM",
    projectTamilName: "மருதம்",
    chapterCode: "02.A",
    menuLabel: "The river-fed oasis",
    tamilMenuLabel: "நதிப் பாசன மருதம்",
    title: "Reviving an ancestral Tamil farmstead",
    tamilTitle: "மருதூர் மூதாதையர் பண்ணையின் மீட்டெடுப்பு",
    description:
      "Set in the sun-baked plains of rural Tamil Nadu and rooted in Chapter 104 (Uzhavu) of the Thirukkural, MARUDHAM begins on a weathered terracotta-roofed farmstead (Odu, Thinnai, Mutham). Partner with your indigenous Umblachery draft bull to puddle flooded clay (Seradithal) and transplant hardy Poongar seedlings into sky-mirror paddy beds.",
    tamilDescription:
      "திருக்குறள் உழவு அதிகாரத்தின் உணர்வோடு தமிழ்நாட்டின் கிராமப்புறச் சமவெளிகளில் அமைந்துள்ள மருதம், ஓட்டு வீடும் திண்ணையும் கொண்ட மூதாதையர் பண்ணையில் தொடங்குகிறது. உம்பளச்சேரி உழவுக் காளையுடன் சேறடித்து, பூங்கார் நாற்றுகளை நட்டுப் பசுமைச் சோலையை உருவாக்க வேண்டும்.",
    details: ["Rural Tamil Nadu · Marudhur", "Umblachery draft bull", "Seradithal & Poongar paddy"],
    tamilDetails: ["மருதூர் · தமிழ்நாடு", "உம்பளச்சேரி உழவுக் காளை", "சேறடித்தல் & பூங்கார் நெல்"],
    image: "/assets/showcase/marudham-farmstead.jpg",
    imageAlt:
      "Ancestral rural Tamil Nadu farmhouse with red terracotta Odu roof, palmyra palms, flooded sky-mirror paddy plots, and an indigenous Umblachery draft bull",
    iconKey: "layers",
    route: "/projects/marudham",
    designBoardUrl: "https://app.milanote.com/1X7dnm1a1KB2ff?p=r3aZrWWliMI",
  },
  {
    id: "marudham-hydraulics",
    projectSlug: "marudham",
    projectNumber: "02",
    projectName: "MARUDHAM",
    projectTamilName: "மருதம்",
    chapterCode: "02.B",
    menuLabel: "Thalaivai & seasons",
    tamilMenuLabel: "தலைவாய் & பருவங்கள்",
    title: "Ancient sluice hydraulics & seasonal rhythm",
    tamilTitle: "பழமையான தலைவாய் மதகும் பருவகாலச் சுழற்சியும்",
    description:
      "Clear river debris and pull the timber lever on the cobblestone Thalaivai intake (Thoombu Kal) to route silt-rich Vandal water down the Vaaykkaal canal on scheduled Murai turns. Farm across Sornavari, Kuruvai, Samba, and Thai seasons, ferment Amirtha Karasal and Panchagavya, and trade at Day 7 Vaara Sandhai through the Vithai Kalanjiyam seed bank.",
    tamilDescription:
      "தலைவாய் மதகில் தும்புக்கல் வால்வை இயக்கி வாய்க்காலில் வண்டல் நீரைப் பாய்ச்சி, சொர்ணவாரி, குறுவை, சம்பா, தை பருவங்களில் பயிர் வளர்க்க வேண்டும். அமிர்தக் கரைசல் மற்றும் பஞ்சகவ்யம் தயாரித்து, ஏழாம் நாள் வாரச் சந்தையில் விதைக் களஞ்சியம் வழியாகப் பரிமாற்றம் செய்யலாம்.",
    details: ["Thalaivai & Vaaykkaal canals", "Sornavari · Kuruvai · Samba · Thai", "Vaara Sandhai & Otrumai"],
    tamilDetails: ["தலைவாய் & வாய்க்கால்", "நான்கு தமிழ் பருவங்கள்", "வாரச் சந்தை & ஒற்றுமை"],
    image: "/assets/showcase/marudham-thalaivai.jpg",
    imageAlt:
      "Ancient carved granite and cobblestone Thalaivai river sluice gate releasing silt-rich monsoon water down a Vaaykkaal canal toward Tamil Nadu rice paddies",
    iconKey: "settings",
    route: "/projects/marudham",
    designBoardUrl: "https://app.milanote.com/1X7dnm1a1KB2ff?p=r3aZrWWliMI",
  },
  {
    id: "tartarus-arena",
    projectSlug: "tartarus",
    projectNumber: "03",
    projectName: "PROJECT TARTARUS",
    projectTamilName: "ப்ராஜெக்ட் டார்டரஸ்",
    chapterCode: "03.A",
    menuLabel: "Cyber-Olympus arena",
    tamilMenuLabel: "சைபர்-ஒலிம்பஸ் அரங்கம்",
    title: "Cyber-Olympus 2.5D Pantheon arena",
    tamilTitle: "சைபர்-ஒலிம்பஸ் 2.5D பாந்தியன் அரங்கம்",
    description:
      "Inside Joshua-zlitch/Project-Tartarus, a circular basalt-and-marble sanctum (ARENA_RADIUS 250) floats over an 8-band 16-bit midnight skybox (#050811 → #0B0F17) ringed by Greek meander gold and cyan conduits. Zeus dispatches six specialized 48px pixel-art gods — Athena, Hephaestus, Helios, Poseidon, Hades, and Hermes — each tracked by pulse-coded state rings and magnetic dock thrones.",
    tamilDescription:
      "Joshua-zlitch/Project-Tartarus-இன் வட்டக் கல் அரங்கம் (#0B0F17 நட்சத்திர வானம், கிரேக்க தங்க-நீல விளிம்புகள்) மீது Zeus தலைமையில் Athena, Hephaestus, Helios, Poseidon, Hades மற்றும் Hermes ஆகிய 7 பிக்சல் முகவர்கள் வண்ண நிலை வளையங்களுடன் செயல்படுகின்றன.",
    details: ["Phaser 4 · ARENA_RADIUS 250", "7-God 48px Pixel Roster", "6 Pulse-Coded State Rings"],
    tamilDetails: ["Phaser 4 · வட்ட அரங்கம்", "7 பிக்சல் கடவுள் முகவர்கள்", "6 நிலை வளையங்கள்"],
    image: "/assets/showcase/tartarus-olympus-arena.jpg",
    imageAlt:
      "PROJECT TARTARUS Cyber-Olympus 2.5D circular obsidian-and-marble pixel art sanctum with Zeus, Athena, Hephaestus, Helios, Poseidon, Hades, and Hermes on luminous color-coded state rings",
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
    menuLabel: "Design schema & runtime",
    tamilMenuLabel: "வடிவமைப்பு & இயக்கம்",
    title: "Design schema, terminal themes & cob/1.0",
    tamilTitle: "வடிவமைப்பு அமைப்பு, தீம்கள் & cob/1.0",
    description:
      "Engineered on a dark obsidian design schema (#0B0F17 void, #1E293B slate rules, Outfit + Plus Jakarta Sans + tabular JetBrains Mono) with three live output terminal themes (Classic, Matrix, Cyberpunk). Pairs a Rust Tauri v2 desktop shell and FastAPI WebSocket sidecar with the loopback-only Chain of Balance (cob/1.0) Atlas Connector.",
    tamilDescription:
      "#0B0F17 கருப்புத் தளம், Outfit + Plus Jakarta Sans + JetBrains Mono எழுத்துருக்கள் மற்றும் Classic, Matrix, Cyberpunk டெர்மினல் தீம்களுடன் Rust Tauri v2, FastAPI WebSocket மற்றும் பாதுகாப்பான cob/1.0 Atlas இணைப்பானை ஒருங்கிணைக்கிறது.",
    details: ["#0B0F17 · Outfit · JetBrains Mono", "Classic · Matrix · Cyberpunk", "Tauri v2 + cob/1.0 Loopback"],
    tamilDetails: ["#0B0F17 · Outfit · JetBrains Mono", "Classic · Matrix · Cyberpunk", "Tauri v2 + cob/1.0 இணைப்பு"],
    image: "/assets/showcase/tartarus-cyber-command.jpg",
    imageAlt:
      "PROJECT TARTARUS Cyber-Olympus architectural schematic with glowing cyan Ionic columns, Greek meander arcs, golden Zeus lightning conduit, and three obsidian terminal monoliths",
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
