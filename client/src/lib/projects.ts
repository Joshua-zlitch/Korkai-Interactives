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
      "An AI companion built to work alongside you like Jarvis and TARS. Engineered as a hardened Electron 34 + React 19 desktop runtime with local LLM abstraction, memory intelligence, Guardian monitoring, and privacy controls.",
    tamilDescription:
      "Jarvis மற்றும் TARS போன்று உங்களுடன் இணைந்து செயல்படும் AI துணைவர். Electron 34, React 19, உள்ளூர் LLM கட்டமைப்பு, நினைவக நுண்ணறிவு மற்றும் தனியுரிமைக் கட்டுப்பாடுகளுடன் உருவாக்கப்பட்டது.",
    tags: ["ELECTRON 34", "REACT 19", "TANSTACK ROUTER", "LOCAL LLM", "VITEST 80/80"],
    visual: "atlas",
    previewImage: "/assets/showcase/atlas-entity.jpg",
    previewAlt: "ATLAS AI desktop companion core study",
    status: "RELEASE v0.1.0  /  WINDOWS x64",
    tamilStatus: "வெளியீடு v0.1.0  /  WINDOWS x64",
    badgeText: "80/80 TESTS",
    tamilBadgeText: "80/80 சோதனைகள்",
    repositoryUrl: "https://github.com/Joshua-zlitch/Atlas-Remake",
    repositoryDescription:
      "An AI companion that works with you just like Jarvis and Tars — Electron Main + Preload sandboxed runtime with AI-01–09 and AT-01–17 modules.",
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
      validationSummary: "15 test files · 80/80 passed · Windows x64 NSIS",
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
      "3D homestead survival game built in Unreal Engine 5. Set on Aethelgard Island, featuring deep seasonal crop agriculture, core hunger/thirst/health mechanics, blueprint-driven sluice gates, and active village trading routes across Oakvale, Riverfall, and Cove Point.",
    tamilDescription:
      "விவசாயம் மற்றும் உயிர்வாழும் சவால்களை அடிப்படையாகக் கொண்ட Unreal Engine 5 விளையாட்டு. ஏதெல்கார்ட் தீவில் பருவகாலப் பயிர் வளர்ப்பு, நீர்ப்பாசன மதகுகள் மற்றும் கடற்கரை கிராம வணிகப் பாதைகளைக் கொண்டுள்ளது.",
    tags: ["UNREAL ENGINE 5", "SURVIVAL", "HOMESTEAD", "BLUEPRINTS"],
    visual: "marudham",
    previewImage: "/assets/showcase/marudham-island.jpg",
    previewAlt: "MARUDHAM coastal island homestead in Unreal Engine 5",
    status: "UNREAL ENGINE 5  /  IN DEVELOPMENT",
    tamilStatus: "UNREAL ENGINE 5  /  உருவாக்கத்தில்",
    badgeText: "UE5 GAME",
    tamilBadgeText: "UE5 விளையாட்டு",
    repositoryDescription:
      "Original 3D homestead survival game engineered in Unreal Engine 5 by KORKAI Interactives.",
    repositoryLanguage: "Unreal Blueprints / C++",
    repoData: {
      owner: "KORKAI",
      repo: "Marudham",
      fullName: "KORKAI / MARUDHAM (UE5)",
      url: "",
      visibility: "private",
      description: "3D homestead survival game built in Unreal Engine 5 on Aethelgard Island.",
      primaryLanguage: "Unreal Blueprints",
      defaultBranch: "main",
      releaseTag: "In Development",
      validationSummary: "Unreal Engine 5 · Aethelgard Island · 3 Village Trade Routes",
      languages: [
        { name: "Unreal Blueprints", percentage: 68, color: "#ec7354" },
        { name: "C++", percentage: 24, color: "#3b82f6" },
        { name: "HLSL", percentage: 8, color: "#4ecdc4" },
      ],
      recentCommits: [],
      subsystems: [
        {
          code: "WORLD / 01",
          title: "Aethelgard Island Homestead",
          tamilTitle: "ஏதெல்கார்ட் தீவு பண்ணை",
          summary:
            "Windswept coastal terraces with seasonal crop growth cycles, weather shifts, and patient survival management across hunger, thirst, and health.",
          tamilSummary:
            "பருவகாலப் பயிர் சுழற்சிகள் மற்றும் பசி, தாகம், ஆரோக்கியம் ஆகிய உயிர்வாழ்வு அமைப்புகள்.",
          items: ["Seasonal Agriculture", "Hunger · Thirst · Health", "Coastal Climate Cycles"],
        },
        {
          code: "WATER / 02",
          title: "Blueprint Sluice Irrigation",
          tamilTitle: "மதகு நீர்ப்பாசன அமைப்பு",
          summary:
            "Physical timber and stone sluice gates engineered in Unreal Blueprints to route highland water into terraced lower plots before drought sets in.",
          tamilSummary:
            "மலைநீரை கீழ்நில வயல்களுக்குக் கொண்டு செல்லும் மர-கல் நீர்ப்பாசன மதகுகள்.",
          items: ["Interactive Sluice Gates", "Terrace Water Routing", "Drought Preparedness"],
        },
        {
          code: "TRADE / 03",
          title: "Coastal Village Economy",
          tamilTitle: "கிராம வணிகப் பாதைகள்",
          summary:
            "Active supply and surplus harvest trade routes connecting three distinct island settlements: Oakvale, Riverfall, and Cove Point.",
          tamilSummary:
            "ஓக்வேல், ரிவர்ஃபால் மற்றும் கோவ் பாயிண்ட் கிராமங்களை இணைக்கும் வணிகப் பாதைகள்.",
          items: ["Oakvale", "Riverfall", "Cove Point Harbor"],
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
      "A 2.5D top-down pixel art AI Playground and native desktop workspace for coding agents — orchestrated by Zeus across Hephaestus, Helios, Hades, Poseidon, Athena, and Hermes over Phaser 4, Tauri v2, and Python FastAPI WebSockets.",
    tamilDescription:
      "React, Phaser 4, Tauri v2 மற்றும் Python FastAPI WebSockets மூலம் இயங்கும் AI coding agents-க்கான 2.5D பிக்சல் கலைப் பணியிடம். Zeus தலைமையில் பல சிறப்பு AI முகவர்களை ஒருங்கிணைக்கிறது.",
    tags: ["PHASER 4", "REACT 19", "TAURI V2", "FASTAPI + WS", "GEMINI API"],
    visual: "tartarus",
    previewImage: "/assets/showcase/tartarus-workspace.jpg",
    previewAlt: "Project Tartarus 2.5D pixel art workspace for autonomous AI coding agents",
    status: "AI PLAYGROUND  /  MOUNT OLYMPUS",
    tamilStatus: "AI PLAYGROUND  /  மவுண்ட் ஒலிம்பஸ்",
    badgeText: "TAURI + WS",
    tamilBadgeText: "TAURI + WS",
    repositoryUrl: "https://github.com/Joshua-zlitch/Project-Tartarus",
    repositoryDescription:
      "AI Playground — 2.5D top-down pixel art workspace for AI coding agents with Mount Olympus multi-agent routing, Hermes integration, Atlas connector, and Tauri v2 Python sidecar.",
    repositoryLanguage: "TypeScript",
    repositoryBranch: "main",
    repoData: {
      owner: "Joshua-zlitch",
      repo: "Project-Tartarus",
      fullName: "Joshua-zlitch/Project-Tartarus",
      url: "https://github.com/Joshua-zlitch/Project-Tartarus",
      visibility: "public",
      description: "AI Playground",
      primaryLanguage: "TypeScript",
      defaultBranch: "main",
      stars: 0,
      forks: 0,
      pushedAt: "2026-12-10T06:47:21Z",
      releaseTag: "Active Main",
      validationSummary: "React 19 · Phaser 4 · Python FastAPI Sidecar · Rust Tauri",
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
          code: "AGENTS / ZEUS",
          title: "Mount Olympus Agent Router",
          tamilTitle: "மவுண்ட் ஒலிம்பஸ் முகவர் இயக்கி",
          summary:
            "Zeus analyzes incoming tasks and dispatches specialized coding agents: Hephaestus (DB/backend), Helios (frontend), Hades (security), Poseidon (API/network), Athena (chat), plus Hermes.",
          tamilSummary:
            "Zeus பணிகளைப் பகுப்பாய்வு செய்து Hephaestus, Helios, Hades, Poseidon, Athena மற்றும் Hermes முகவர்களுக்குப் பகிர்கிறது.",
          items: ["Zeus JSON Task Router", "Hermes Agent + IMAP", "AtlasConnectorPanel Bridge"],
        },
        {
          code: "ARENA / 2.5D",
          title: "Phaser 4 Workspace & VFX",
          tamilTitle: "Phaser 4 பிக்சல் அரங்கம்",
          summary:
            "Interactive 2.5D top-down studio (PhaserArena) with Event Injector Dock, project folder selection, fullscreen toggle, custom theme engine, and live terminal output streaming.",
          tamilSummary:
            "ஊடாடும் 2.5D பிக்சல் பணியிடம், நிகழ்வு கட்டுப்பாடு, கோப்புறை தேர்வு, தீம் அமைப்பு மற்றும் நேரடி டெர்மினல் வெளியீடு.",
          items: ["PhaserArena Canvas", "EventInjectorDock", "Live Terminal & Theme Engine"],
        },
        {
          code: "RUNTIME / V2",
          title: "Tauri v2 & FastAPI Sidecar",
          tamilTitle: "Tauri v2 & FastAPI அமைப்பு",
          summary:
            "Rust-backed Tauri desktop shell paired with a bundled Python FastAPI WebSocket sidecar (backend/main.py) for non-blocking async Gemini LLM execution.",
          tamilSummary:
            "Rust Tauri டெஸ்க்டாப் அமைப்புடன் இணைந்த Python FastAPI WebSocket மற்றும் Gemini API இணைப்பு.",
          items: ["Rust Tauri v2 Shell", "FastAPI Async WebSockets", "build-sidecar.ps1 Packager"],
        },
      ],
    },
  },
];
