import { calculateLanguageBreakdown, type RepoMetadata } from "./githubRepos";

export type Project = {
  number: string;
  slug: "atlas" | "marudham" | "tartarus";
  route: `/projects/${string}`;
  name: string;
  tamilName: string;
  description: string;
  tamilDescription: string;
  tags: string[];
  visual: "atlas" | "marudham" | "tartarus";
  previewImage: string;
  previewAlt: string;
  status: string;
  tamilStatus: string;
  badgeText: string;
  tamilBadgeText: string;
  liveUrl?: string;
  repositoryUrl?: string;
  repositoryDescription: string;
  repositoryLanguage?: string;
  repositoryBranch?: string;
  repoData?: RepoMetadata;
};

export const projects: Project[] = [
  {
    number: "01",
    slug: "atlas",
    route: "/projects/atlas",
    name: "ATLAS",
    tamilName: "அட்லஸ்",
    description:
      "An AI companion built to work alongside you like Jarvis and TARS. Engineered as a hardened Electron 34 + React 19 desktop runtime with an OKLCH smoked-glass design system (Sora + Manrope), 5-state Orb visualizer, local LLM abstraction, memory intelligence, and Guardian monitoring.",
    tamilDescription:
      "Jarvis மற்றும் TARS போன்று உங்களுடன் இணைந்து செயல்படும் AI துணைவர். Electron 34, React 19, OKLCH கண்ணாடி வடிவமைப்பு, 5-நிலை Orb, உள்ளூர் LLM கட்டமைப்பு மற்றும் கார்டியன் கண்காணிப்புடன் உருவாக்கப்பட்டது.",
    tags: ["ELECTRON 34", "OKLCH GLASS UI", "5-STATE ORB", "SORA + MANROPE", "VITEST 80/80"],
    visual: "atlas",
    previewImage: "/assets/showcase/atlas-orb-sanctum.jpg",
    previewAlt:
      "ATLAS smoked-obsidian glass AI companion Orb with luminous ice-blue capsule eyes and electric cobalt Saturn orbital rings",
    status: "RELEASE v0.1.0  /  WINDOWS x64",
    tamilStatus: "வெளியீடு v0.1.0  /  WINDOWS x64",
    badgeText: "80/80 TESTS",
    tamilBadgeText: "80/80 சோதனைகள்",
    repositoryUrl: "https://github.com/Joshua-zlitch/Atlas-Remake",
    repositoryDescription:
      "An AI companion that works with you just like Jarvis and Tars — OKLCH glass UI (Sora + Manrope), 5-state Orb (orb.png), UX-01–04 contracts, and Electron Main + Preload sandboxed AI-01–09 and AT-01–17 modules.",
    repositoryLanguage: "TypeScript",
    repositoryBranch: "main",
    repoData: {
      owner: "Joshua-zlitch",
      repo: "Atlas-Remake",
      fullName: "Joshua-zlitch/Atlas-Remake",
      url: "https://github.com/Joshua-zlitch/Atlas-Remake",
      visibility: "public",
      description: "An AI companion that works with you just like Jarvis and Tars",
      primaryLanguage: "TypeScript",
      defaultBranch: "main",
      stars: 1,
      forks: 0,
      pushedAt: "2026-10-31T17:29:38Z",
      releaseTag: "v0.1.0",
      validationSummary: "Sora + Manrope · OKLCH Glass UI · 15 test files (80/80 passed) · Windows x64 NSIS",
      languages: calculateLanguageBreakdown({
        TypeScript: 454329,
        CSS: 8441,
        HTML: 434,
        JavaScript: 335,
      }),
      recentCommits: [
        {
          sha: "bf821a4",
          date: "2026-09-14T15:07:11Z",
          message: "feat(atlas): add privacy and learning controls",
        },
        {
          sha: "b316836",
          date: "2026-08-18T19:21:02Z",
          message: "fix(atlas): restore packaged ui interaction",
        },
        {
          sha: "65cf23b",
          date: "2026-08-18T19:14:44Z",
          message: "fix(atlas): resolve packaged renderer blank screen",
        },
        {
          sha: "bd4b497",
          date: "2026-08-18T19:07:22Z",
          message: "docs(atlas): add v0.1.0 release notes",
        },
      ],
      subsystems: [
        {
          code: "AI-01 → AI-09",
          title: "AI Runtime Foundation",
          tamilTitle: "AI இயக்க அடித்தளம்",
          summary:
            "Local LLM runtime abstraction with structured conversation handling, memory intelligence, planning, tool orchestration, and empirical verification.",
          tamilSummary:
            "உள்ளூர் LLM இணைப்பு, உரையாடல் சூழல், நினைவக நுண்ணறிவு, திட்டமிடல் மற்றும் கருவி ஒருங்கிணைப்பு.",
          items: ["Local LLM Abstraction", "Memory Intelligence", "Privacy & Learning Controls"],
        },
        {
          code: "AT-01 → AT-17",
          title: "Desktop System Runtime",
          tamilTitle: "டெஸ்க்டாப் அமைப்பு இயக்கம்",
          summary:
            "Full desktop operations covering workspace management, filesystem control, terminal execution, Guardian monitoring, automation, and event scheduling.",
          tamilSummary:
            "பணியிட நிர்வாகம், கோப்பு அமைப்பு, டெர்மினல் இயக்கம், கார்டியன் கண்காணிப்பு மற்றும் தானியக்கம்.",
          items: ["Workspace & Filesystem", "Guardian Monitoring", "Terminal & App Control"],
        },
        {
          code: "SEC / PERSIST",
          title: "Sandboxed Security & Recovery",
          tamilTitle: "பாதுகாப்பும் தரவு மீட்பும்",
          summary:
            "Strict Electron sandboxing (contextIsolation, nodeIntegration: false, restricted IPC), prompt-injection boundary handling, and backup corruption recovery.",
          tamilSummary:
            "பாதுகாப்பான Electron sandbox, வரையறுக்கப்பட்ட IPC மற்றும் தரவு மீட்பு அமைப்பு.",
          items: ["Strict IPC Boundary", "Prompt-Injection Guard", "Local Backup Recovery"],
        },
      ],
    },
  },
  {
    number: "02",
    slug: "marudham",
    route: "/projects/marudham",
    name: "MARUDHAM",
    tamilName: "மருதம்",
    description:
      "Marudham: The River-Fed Oasis is a tactile 3D third-person agricultural simulation set in the sun-baked plains of rural Tamil Nadu. Revive an ancestral farmstead in Marudhur by unsealing an ancient cobblestone river sluice gate (Thalaivai) and partnering with an indigenous Umblachery draft bull to turn parched earth into a green oasis.",
    tamilDescription:
      "தமிழ்நாட்டின் கிராமப்புறச் சமவெளிகளில் அமைந்துள்ள 3D வேளாண் உருவகப்படுத்துதல் விளையாட்டு. மருதூர் மூதாதையர் பண்ணையை மீட்டெடுக்க பழமையான தலைவாய் மதகைத் திறந்து, உம்பளச்சேரி உழவுக் காளையுடன் சேர்ந்து வறண்ட நிலத்தைப் பசுமைச் சோலையாக மாற்ற வேண்டும்.",
    tags: ["UNREAL ENGINE 5", "AGRICULTURAL SIM", "THALAIVAI HYDRAULICS", "UMBLACHERY BULL", "4 TAMIL SEASONS"],
    visual: "marudham",
    previewImage: "/assets/showcase/marudham-farmstead.jpg",
    previewAlt: "Marudham ancestral rural Tamil Nadu farmstead with Odu terracotta roof, sky-mirror paddy fields, and Umblachery draft bull",
    status: "THE RIVER-FED OASIS  /  UE5",
    tamilStatus: "நதிப் பாசன மருதம்  /  UE5",
    badgeText: "UE5 GAME",
    tamilBadgeText: "UE5 விளையாட்டு",
    liveUrl: "https://app.milanote.com/1X7dnm1a1KB2ff?p=r3aZrWWliMI",
    repositoryDescription:
      "Rooted in Chapter 104 (Uzhavu) of the Thirukkural — tactile Tamil Nadu farming, gravity-fed river hydraulics, organic bio-fermentation, and egalitarian community solidarity (Otrumai).",
    repositoryLanguage: "Unreal Engine 5 / Blueprints",
    repoData: {
      owner: "KORKAI",
      repo: "Marudham",
      fullName: "MARUDHAM · THE RIVER-FED OASIS",
      url: "",
      visibility: "private",
      description:
        "A tactile 3D third-person agricultural simulation set in the sun-baked plains of rural Tamil Nadu.",
      primaryLanguage: "Unreal Engine 5",
      defaultBranch: "main",
      releaseTag: "Active Pre-Production",
      validationSummary: "Marudhur, Tamil Nadu · Thirukkural Ch. 104 (Uzhavu) · Milanote Design Bible",
      languages: [
        { name: "Unreal Blueprints", percentage: 68, color: "#ec7354" },
        { name: "C++", percentage: 24, color: "#3b82f6" },
        { name: "HLSL", percentage: 8, color: "#4ecdc4" },
      ],
      recentCommits: [],
      subsystems: [
        {
          code: "HYDRAULICS / THALAIVAI",
          title: "River Sluice & Canal Flow",
          tamilTitle: "தலைவாய் மதகு & வாய்க்கால்",
          summary:
            "Clear river debris at the Thalaivai stone intake, pull the timber lever on the granite Thoombu Kal valve to calibrate Low Flow or Full Bore Vandal silt surges, manage Murai water turns (Days 1 & 4), and patrol earthen Varappu bunds.",
          tamilSummary:
            "தலைவாய் மதகில் அடைப்பை நீக்கி, தும்புக்கல் வால்வு வழியாக வாய்க்காலில் வண்டல் நீரைப் பாய்ச்சி, வரப்புகளையும் மடைகளையும் பராமரிக்கும் பாசன அமைப்பு.",
          items: [
            "Thalaivai & Thoombu Kal Valve",
            "Murai Water Turns (Days 1 & 4)",
            "Varappu Patrol & Madai Inlets",
          ],
        },
        {
          code: "LABOR / UMBLACHERY",
          title: "Draft Bull & Organic Husbandry",
          tamilTitle: "உம்பளச்சேரி காளை & இயற்கை உழவு",
          summary:
            "Partner with an indigenous Umblachery draft bull hitched to a wooden Parambu or Kalappai for Seradithal mud puddling. Pace bull fatigue, provide Day 6 grazing & neem-oil hoof care, and brew Amirtha Karasal and Panchagavya in clay vats.",
          tamilSummary:
            "உம்பளச்சேரி காளையுடன் சேறடித்தல், பரம்பு அடித்தல், விலங்கு சோர்வைக் கவனித்தல் மற்றும் அமிர்தக் கரைசல், பஞ்சகவ்யம் தயாரித்தல்.",
          items: [
            "Seradithal Puddling (Parambu / Kalappai)",
            "Bull Fatigue & Trust Recovery",
            "Amirtha Karasal & Panchagavya Brewing",
          ],
        },
        {
          code: "SEASONS / SANDHAI",
          title: "Four Tamil Seasons & Otrumai",
          tamilTitle: "நான்கு பருவங்கள் & வாரச் சந்தை",
          summary:
            "Farm across Sornavari drought, Kuruvai monsoon, Samba great spate, and Thai courtyard curing (Mutham) with heritage Poongar, Thooyamalli, and Mappillai Samba seeds. Trade via Maattu Vandi at Day 7 Vaara Sandhai and build Vivasaya Sangam solidarity (Otrumai).",
          tamilSummary:
            "சொர்ணவாரி, குறுவை, சம்பா, தை ஆகிய நான்கு பருவங்களில் பாரம்பரிய நெல் வகைகளை வளர்த்து, வாரச் சந்தை மற்றும் விதைக் களஞ்சியம் மூலம் ஒற்றுமையை (Otrumai) வளர்த்தல்.",
          items: [
            "Sornavari · Kuruvai · Samba · Thai",
            "Poongar · Thooyamalli · Mappillai Samba",
            "Vaara Sandhai & Vithai Kalanjiyam",
          ],
        },
      ],
    },
  },
  {
    number: "03",
    slug: "tartarus",
    route: "/projects/tartarus",
    name: "PROJECT TARTARUS",
    tamilName: "ப்ராஜெக்ட் டார்டரஸ்",
    description:
      "A 2.5D top-down Cyber-Olympus pixel art arena and native desktop workspace for AI coding agents — set on a #0B0F17 obsidian-marble circular sanctum where Zeus orchestrates Athena, Hephaestus, Helios, Poseidon, Hades, and Hermes over Phaser 4, Tauri v2, and Python FastAPI WebSockets.",
    tamilDescription:
      "#0B0F17 சைபர்-ஒலிம்பஸ் வட்ட அரங்கில் Zeus தலைமையில் Athena, Hephaestus, Helios, Poseidon, Hades மற்றும் Hermes ஆகிய 7 AI முகவர்களை Phaser 4, Tauri v2 மற்றும் FastAPI WebSockets மூலம் ஒருங்கிணைக்கும் 2.5D பிக்சல் பணியிடம்.",
    tags: ["PHASER 4", "CYBER-OLYMPUS", "7-GOD PANTHEON", "TAURI V2", "COB/1.0 BRIDGE"],
    visual: "tartarus",
    previewImage: "/assets/showcase/tartarus-olympus-arena.jpg",
    previewAlt:
      "Project Tartarus Cyber-Olympus 2.5D circular obsidian-and-marble pixel art arena with the 7 Greek god AI agents on color-coded telemetry rings",
    status: "CYBER-OLYMPUS  /  ARENA R250",
    tamilStatus: "சைபர்-ஒலிம்பஸ்  /  அரங்கம் R250",
    badgeText: "TAURI + WS",
    tamilBadgeText: "TAURI + WS",
    repositoryUrl: "https://github.com/Joshua-zlitch/Project-Tartarus",
    repositoryDescription:
      "Cyber-Olympus 2.5D pixel-art workspace — #0B0F17 obsidian void, 7-god Pantheon color & sprite schema, 3 output terminal themes (Classic / Matrix / Cyberpunk), Chain of Balance (cob/1.0) loopback Atlas connector, and Tauri v2 Python sidecar.",
    repositoryLanguage: "TypeScript",
    repositoryBranch: "main",
    repoData: {
      owner: "Joshua-zlitch",
      repo: "Project-Tartarus",
      fullName: "Joshua-zlitch/Project-Tartarus",
      url: "https://github.com/Joshua-zlitch/Project-Tartarus",
      visibility: "public",
      description: "2.5D Cyber-Olympus AI Agent Arena",
      primaryLanguage: "TypeScript",
      defaultBranch: "main",
      stars: 0,
      forks: 0,
      pushedAt: "2026-12-10T06:47:21Z",
      releaseTag: "Active Main",
      validationSummary: "Outfit + Plus Jakarta Sans + JetBrains Mono · #0B0F17 Void · cob/1.0 Loopback",
      languages: calculateLanguageBreakdown({
        TypeScript: 706214,
        Python: 118409,
        CSS: 3489,
        Rust: 2569,
        HTML: 1534,
        PowerShell: 1271,
      }),
      recentCommits: [
        {
          sha: "52b3e92",
          date: "2026-12-10T06:47:21Z",
          message: "feat(workspace): add project folder selection and fullscreen support",
        },
        {
          sha: "b3f4c95",
          date: "2026-12-09T16:38:26Z",
          message: "feat: integrate Hermes agent and Atlas connector panel",
        },
        {
          sha: "b73c20c",
          date: "2026-12-09T14:54:53Z",
          message: "new design and vfx",
        },
        {
          sha: "8d0cb7f",
          date: "2026-12-01T04:52:55Z",
          message: "feat: implement terminal output and theme engine",
        },
      ],
      subsystems: [
        {
          code: "SCHEMA / UI",
          title: "Cyber-Olympus Design System",
          tamilTitle: "சைபர்-ஒலிம்பஸ் வடிவமைப்பு அமைப்பு",
          summary:
            "Dark obsidian canvas (#0B0F17) with #1E293B slate rules, Outfit display + Plus Jakarta Sans UI + tabular JetBrains Mono typography, magnetic throne dock bounce animations, and three live output terminal themes (Classic, Matrix, Cyberpunk).",
          tamilSummary:
            "#0B0F17 ஆழ்கடல்-கருப்பு தளம், Outfit + Plus Jakarta Sans + JetBrains Mono எழுத்துருக்கள் மற்றும் Classic, Matrix, Cyberpunk டெர்மினல் தீம்கள்.",
          items: [
            "#0B0F17 Void · #F59E0B Gold · #22D3EE Cyan",
            "Outfit · Plus Jakarta Sans · JetBrains Mono",
            "Classic · Matrix · Cyberpunk Terminal Themes",
          ],
        },
        {
          code: "PANTHEON / 2.5D",
          title: "Phaser 4 Sanctum & 7-God VFX",
          tamilTitle: "Phaser 4 பாந்தியன் அரங்கம் & VFX",
          summary:
            "Procedural circular basalt-marble arena (ARENA_RADIUS 250) over an 8-band 16-bit stratosphere skybox with Mount Olympus Parthenon, astrolabe arcs, 10 FPS braziers, 48px pixel sprites, and pulse-coded state rings for Zeus, Athena, Hephaestus, Helios, Poseidon, Hades, and Hermes.",
          tamilSummary:
            "ARENA_RADIUS 250 வட்டக் கல் அரங்கம், 8-அடுக்கு நட்சத்திர வானம், 48px 7-கடவுள் பிக்சல் உருவங்கள் மற்றும் வண்ண நிலை வளையங்கள்.",
          items: [
            "Circular Basalt-Marble Sanctum & Meander Rim",
            "6 Pulse-Coded State Rings (420ms–2600ms)",
            "Magnetic Dock Thrones & Idle Power Flexes",
          ],
        },
        {
          code: "RUNTIME / COB 1.0",
          title: "Atlas Connector & Tauri v2 Sidecar",
          tamilTitle: "Atlas இணைப்பான் & Tauri v2 இயக்கி",
          summary:
            "Chain of Balance (cob/1.0) loopback-only transport (127.0.0.1:3000) enforcing workspace boundaries with zero autonomous file mutation, paired with a Rust Tauri v2 shell and PyInstaller FastAPI WebSocket sidecar (port 8000) running async Gemini orchestration.",
          tamilSummary:
            "Chain of Balance (cob/1.0) பாதுகாப்பான loopback இணைப்பு, Rust Tauri v2 கட்டமைப்பு மற்றும் FastAPI WebSocket Gemini இயக்கி.",
          items: [
            "Loopback-Only cob/1.0 Handshake & Heartbeat",
            "Hermes IMAP Read-Mail (SEEN) Context Sync",
            "Rust Tauri v2 + FastAPI PyInstaller Sidecar",
          ],
        },
      ],
    },
  },
];
