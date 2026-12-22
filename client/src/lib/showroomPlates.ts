import { projects } from "./projects";
import { webWorks } from "./webWorks";

export type ShowroomLanguage = "en" | "ta";

export type TamilMonumentId =
  | "brihadeeswarar"
  | "kallanai"
  | "gopuram"
  | "mandapam"
  | "darasuram"
  | "mahabalipuram";

export interface TamilMonumentWall {
  id: TamilMonumentId;
  image: string;
  name: string;
  tamilName: string;
  era: string;
  tamilEra: string;
  location: string;
  tamilLocation: string;
  coordinates: string;
}

export interface ShowroomPlate {
  id: string;
  index: string;
  fileTag: string;
  title: string;
  tamilTitle: string;
  caption: string;
  tamilCaption: string;
  category: string;
  tamilCategory: string;
  image: string;
  ratio: number;
  monumentId: TamilMonumentId;
  href: string;
  external?: boolean;
  actionLabel: string;
  tamilActionLabel: string;
}

export interface MandapamArchStop {
  kind: "arch";
  id: string;
  archRole: "entry" | "divider";
  index: string;
  image: string;
  wingLabel: string;
  tamilWingLabel: string;
  title: string;
  tamilTitle: string;
  subtitle: string;
  tamilSubtitle: string;
  monumentId: TamilMonumentId;
}

export interface MandapamInfoStop {
  kind: "info";
  id: string;
  wing: "web" | "main";
  projectNumber: string;
  index: string;
  slug: string;
  title: string;
  tamilTitle: string;
  category: string;
  tamilCategory: string;
  description: string;
  tamilDescription: string;
  highlight: string;
  tags: string[];
  metaLine: string;
  tamilMetaLine: string;
  primaryHref: string;
  primaryLabel: string;
  tamilPrimaryLabel: string;
  primaryExternal?: boolean;
  secondaryHref?: string;
  secondaryLabel?: string;
  tamilSecondaryLabel?: string;
  monumentId: TamilMonumentId;
}

export interface MandapamPreviewStop {
  kind: "preview";
  id: string;
  wing: "web" | "main";
  index: string;
  previewNumber: string;
  previewTotal: string;
  fileTag: string;
  projectTitle: string;
  tamilProjectTitle: string;
  title: string;
  tamilTitle: string;
  caption: string;
  tamilCaption: string;
  image: string;
  ratio: number;
  monumentId: TamilMonumentId;
  href: string;
  external?: boolean;
  actionLabel: string;
  tamilActionLabel: string;
  side: "left" | "right";
}

export type MandapamStop =
  | MandapamArchStop
  | MandapamInfoStop
  | MandapamPreviewStop;

export const TAMIL_MONUMENTS: Record<TamilMonumentId, TamilMonumentWall> = {
  brihadeeswarar: {
    id: "brihadeeswarar",
    image: "/assets/showroom/tamil_chola_vimana_wall_1797864784399.jpg",
    name: "Brihadeeswarar Vimana",
    tamilName: "தஞ்சை பெரிய கோயில் விமானம்",
    era: "Chola Dynasty · c. 1010 CE",
    tamilEra: "சோழர் காலம் · கி.பி. 1010",
    location: "Thanjavur, Tamil Nadu",
    tamilLocation: "தஞ்சாவூர், தமிழ்நாடு",
    coordinates: "10°46′N  79°07′E",
  },
  kallanai: {
    id: "kallanai",
    image: "/assets/showroom/tamil_kallanai_stone_wall_1797864783514.jpg",
    name: "Kallanai Grand Anicut",
    tamilName: "கல்லணை நீர் மதகு",
    era: "Early Chola · c. 150 CE",
    tamilEra: "பழைய சோழர் · கி.பி. 150",
    location: "Kaveri Delta, Trichy",
    tamilLocation: "காவிரிப் படுகை, திருச்சி",
    coordinates: "10°49′N  78°49′E",
  },
  gopuram: {
    id: "gopuram",
    image: "/assets/showroom/tamil_gopuram_gate_wall_1797864785799.jpg",
    name: "Pandya Gopuram Gateway",
    tamilName: "பாண்டியர் கோபுர வாயில்",
    era: "Pandya Architecture · 13th c.",
    tamilEra: "பாண்டியர் காலம் · 13-ஆம் நூற்றாண்டு",
    location: "Southern Tamil Nadu",
    tamilLocation: "தென் தமிழ்நாடு",
    coordinates: "09°55′N  78°07′E",
  },
  mandapam: {
    id: "mandapam",
    image: "/assets/showroom/tamil_mandapam_pillars_wall_1797864784632.jpg",
    name: "Thousand-Pillar Mandapam",
    tamilName: "ஆயிரங்கால் மண்டபம்",
    era: "Dravidian Colonnade · 16th c.",
    tamilEra: "திராவிடத் தூண் மண்டபம்",
    location: "Madurai & Rameswaram Tradition",
    tamilLocation: "மதுரை & ராமேஸ்வரம் மரபு",
    coordinates: "09°55′N  78°07′E",
  },
  darasuram: {
    id: "darasuram",
    image: "/assets/showroom/tamil_yali_relief_wall_1797864785688.jpg",
    name: "Airavatesvara Lotus & Wheel",
    tamilName: "தாராசுரம் தாமரை & தேர்ச் சக்கரம்",
    era: "Later Chola · c. 1166 CE",
    tamilEra: "பிற்காலச் சோழர் · கி.பி. 1166",
    location: "Darasuram, Kumbakonam",
    tamilLocation: "தாராசுரம், கும்பகோணம்",
    coordinates: "10°56′N  79°21′E",
  },
  mahabalipuram: {
    id: "mahabalipuram",
    image: "/assets/showroom/tamil_pallava_shore_wall_1797864783038.jpg",
    name: "Shore Temple Monoliths",
    tamilName: "மாமல்லபுரம் கடற்கரைக் கோயில்",
    era: "Pallava Dynasty · c. 700 CE",
    tamilEra: "பல்லவர் காலம் · கி.பி. 700",
    location: "Mahabalipuram, Bay of Bengal",
    tamilLocation: "மாமல்லபுரம், வங்காள விரிகுடா",
    coordinates: "12°36′N  80°11′E",
  },
};

export const MANDAPAM_TEXTURES = {
  sculptures: "/assets/showroom/mandapam/wall-sculptures.webp",
  scriptures: "/assets/showroom/mandapam/wall-scriptures.webp",
  ceiling: "/assets/showroom/mandapam/ceiling-beams.webp",
  floor: "/assets/showroom/mandapam/floor-tiles.webp",
  sanctum: "/assets/showroom/mandapam/sanctum-end.webp",
  entryArch: "/assets/showroom/mandapam/entry-arch.webp",
  innerArch: "/assets/showroom/mandapam/inner-arch.webp",
} as const;

export const MONUMENT_WASH_GRADIENTS: Record<TamilMonumentId, string> = {
  brihadeeswarar:
    "linear-gradient(108deg, #ff7a48 0%, #f0b05e 32%, #7d56b8 68%, #d96d46 100%)",
  kallanai:
    "linear-gradient(108deg, #e89c4c 0%, #5bb5a8 38%, #4768a8 72%, #df8c4e 100%)",
  gopuram:
    "linear-gradient(108deg, #f27c5c 0%, #d95d8f 36%, #6856c2 72%, #f0a85b 100%)",
  mandapam:
    "linear-gradient(108deg, #ff8547 0%, #d8b263 34%, #8a56c4 68%, #f07148 100%)",
  darasuram:
    "linear-gradient(108deg, #f59c42 0%, #cf586e 38%, #7c4fc2 74%, #e5a856 100%)",
  mahabalipuram:
    "linear-gradient(108deg, #e0985c 0%, #63a4bd 38%, #6d58b5 72%, #df7a4f 100%)",
};

export const SHOWROOM_PLATES: ShowroomPlate[] = [
  {
    id: "marudham-farm",
    index: "01",
    fileTag: "marudham-farm.ue5",
    title: "Marudham Ancestral Farmstead",
    tamilTitle: "மருதம் மூதாதையர் பண்ணை",
    caption:
      "Terracotta Odu rooftops, sky-mirror paddy fields, and an Umblachery draft bull rooted in rural Tamil Nadu.",
    tamilCaption:
      "ஓடு வேய்ந்த கூரைகள், நீர் நிறைந்த வயல்கள் மற்றும் உம்பளச்சேரி உழவுக் காளையுடன் உருவாகும் மருதம் உலகம்.",
    category: "UE5 World",
    tamilCategory: "UE5 உலகம்",
    image: "/assets/showcase/marudham-farmstead.jpg",
    ratio: 1.78,
    monumentId: "brihadeeswarar",
    href: "/projects/marudham",
    actionLabel: "Open Marudham",
    tamilActionLabel: "மருதம் காண்க",
  },
  {
    id: "marudham-thalaivai",
    index: "02",
    fileTag: "thalaivai-sluice.ue5",
    title: "Thalaivai River Sluice",
    tamilTitle: "தலைவாய் மதகு நீர்ப்பாசனம்",
    caption:
      "Gravity-fed river intake hydraulics and granite Thoombu Kal valve turns inspired by Kaveri delta engineering.",
    tamilCaption:
      "காவிரிப் படுகை நீர் மேலாண்மையிலிருந்து உருவான தலைவாய் மதகும் தும்புக்கல் வால்வு அமைப்பும்.",
    category: "Hydraulics Sim",
    tamilCategory: "பாசன இயந்திரம்",
    image: "/assets/showcase/marudham-thalaivai.jpg",
    ratio: 1.78,
    monumentId: "kallanai",
    href: "/projects/marudham",
    actionLabel: "Open Marudham",
    tamilActionLabel: "மருதம் காண்க",
  },
  {
    id: "atlas-orb",
    index: "03",
    fileTag: "atlas-orb.exe",
    title: "ATLAS Smoked-Glass Orb",
    tamilTitle: "அட்லஸ் 5-நிலை Orb",
    caption:
      "Five-state runtime sphere built with Electron 34, local LLM abstraction, and electric cobalt rings.",
    tamilCaption:
      "Electron 34 மற்றும் உள்ளூர் LLM கட்டமைப்புடன் இயங்கும் 5-நிலை கண்ணாடி Orb நுண்ணறிவு.",
    category: "AI Runtime",
    tamilCategory: "AI இயக்கம்",
    image: "/assets/showcase/atlas-orb-sanctum.jpg",
    ratio: 1.5,
    monumentId: "gopuram",
    href: "/projects/atlas",
    actionLabel: "Open Atlas",
    tamilActionLabel: "அட்லஸ் காண்க",
  },
  {
    id: "atlas-glass",
    index: "04",
    fileTag: "atlas-ui.oklch",
    title: "OKLCH Desktop Shell",
    tamilTitle: "OKLCH டெஸ்க்டாப் தளம்",
    caption:
      "Sandboxed desktop companion shell with strict IPC contracts, memory intelligence, and calm dark typography.",
    tamilCaption:
      "பாதுகாப்பான IPC வரம்புகளும் தெளிவான கருப்பு-நீல வடிவமைப்பும் கொண்ட டெஸ்க்டாப் துணைவர்.",
    category: "Desktop UI",
    tamilCategory: "டெஸ்க்டாப் UI",
    image: "/assets/showcase/atlas-glass-runtime.jpg",
    ratio: 1.78,
    monumentId: "mandapam",
    href: "/projects/atlas",
    actionLabel: "Open Atlas",
    tamilActionLabel: "அட்லஸ் காண்க",
  },
  {
    id: "tartarus-arena",
    index: "05",
    fileTag: "olympus-arena.p4",
    title: "Cyber-Olympus 2.5D Arena",
    tamilTitle: "சைபர்-ஒலிம்பஸ் வட்ட அரங்கம்",
    caption:
      "Seven specialized 48px pixel agents orchestrated on a circular obsidian-and-marble sanctum.",
    tamilCaption:
      "வட்டக் கல் அரங்கில் ஒருங்கிணைக்கப்படும் 7 சிறப்பு பிக்சல் AI முகவர்கள்.",
    category: "Phaser 4 Arena",
    tamilCategory: "Phaser 4 அரங்கம்",
    image: "/assets/showcase/tartarus-olympus-arena.jpg",
    ratio: 1.6,
    monumentId: "darasuram",
    href: "/projects/tartarus",
    actionLabel: "Open Tartarus",
    tamilActionLabel: "டார்டரஸ் காண்க",
  },
  {
    id: "tartarus-command",
    index: "06",
    fileTag: "tartarus-ws.rs",
    title: "Command Bridge Workspace",
    tamilTitle: "கட்டுப்பாட்டுப் பலகை",
    caption:
      "Tauri v2 shell paired with a Python FastAPI WebSocket sidecar and loopback-verified agent transport.",
    tamilCaption:
      "Tauri v2 மற்றும் FastAPI WebSocket இணைப்பால் இயங்கும் பாதுகாப்பான முகவர் கட்டமைப்பு.",
    category: "Systems Bridge",
    tamilCategory: "இணைப்பு அமைப்பு",
    image: "/assets/showcase/tartarus-cyber-command.jpg",
    ratio: 1.78,
    monumentId: "mahabalipuram",
    href: "/projects/tartarus",
    actionLabel: "Open Tartarus",
    tamilActionLabel: "டார்டரஸ் காண்க",
  },
  {
    id: "shadermedic-web",
    index: "07",
    fileTag: "shadermedic.glsl",
    title: "Shader Medic IDE",
    tamilTitle: "ஷேடர் மெடிக் IDE",
    caption:
      "Cross-engine shader debugger and porting workspace spanning Godot, Unity URP, Unreal .usf, and GLSL.",
    tamilCaption:
      "Godot, Unity URP, Unreal மற்றும் GLSL ஷேடர்களை ஆராய்ந்து சரி செய்யும் இணையப் பணியிடம்.",
    category: "Web Tool",
    tamilCategory: "இணையக் கருவி",
    image: "/assets/webworks/shadermedic.png",
    ratio: 1.78,
    monumentId: "brihadeeswarar",
    href: "https://shadermedic.vercel.app/",
    external: true,
    actionLabel: "Visit Shader Medic",
    tamilActionLabel: "தளம் திறக்கவும்",
  },
  {
    id: "cookebyte-web",
    index: "08",
    fileTag: "cookebyte.web",
    title: "CookeByte Retail Studio",
    tamilTitle: "குக்பைட் படைப்பு தளம்",
    caption:
      "Scroll-choreographed storefront showcase crafted for local brands, custom web builds, and video campaigns.",
    tamilCaption:
      "உள்ளூர் வணிகங்களுக்கான ஸ்க்ரோல் வடிவமைப்பும் விளம்பரத் தளமும் கொண்ட படைப்புப் பக்கம்.",
    category: "Brand Showcase",
    tamilCategory: "வணிகத் தளம்",
    image: "/assets/webworks/cookebyte.png",
    ratio: 1.78,
    monumentId: "mandapam",
    href: "https://cooke-byte-portfolio.vercel.app/",
    external: true,
    actionLabel: "Visit CookeByte",
    tamilActionLabel: "தளம் திறக்கவும்",
  },
  {
    id: "creamy-scroll",
    index: "09",
    fileTag: "palanidairy.web",
    title: "Creamy Scroll Story",
    tamilTitle: "பழனி பால்பண்ணை தளம்",
    caption:
      "Editorial dairy storefront pairing customer sign-in, catalog curation, order tracking, and admin tooling.",
    tamilCaption:
      "வாடிக்கையாளர் உள்நுழைவு, கூடை மற்றும் ஆர்டர் வரலாற்றுடன் கூடிய இணைய வணிகத் தளம்.",
    category: "Storefront",
    tamilCategory: "வணிக வலைத்தளம்",
    image: "/assets/webworks/creamy-scroll-story.png",
    ratio: 1.78,
    monumentId: "mahabalipuram",
    href: "https://creamy-scroll-story.vercel.app/",
    external: true,
    actionLabel: "Visit Storefront",
    tamilActionLabel: "தளம் திறக்கவும்",
  },
  {
    id: "marudham-canal",
    index: "10",
    fileTag: "sandhai-trade.ue5",
    title: "Sluice & Sandhai Economy",
    tamilTitle: "நீர் மதகும் வாரச் சந்தையும்",
    caption:
      "Seasonal Maattu Vandi trade cycles and cooperative village solidarity powered by organic paddy harvests.",
    tamilCaption:
      "நான்கு பருவ நெல் சாகுபடியும் மாட்டு வண்டி வாரச் சந்தை வணிகமும் இணைந்த வாழ்க்கைச் சுழற்சி.",
    category: "World Economy",
    tamilCategory: "உலகப் பொருளாதாரம்",
    image: "/assets/showcase/marudham-sluice.jpg",
    ratio: 1.78,
    monumentId: "kallanai",
    href: "/projects/marudham",
    actionLabel: "Open Marudham",
    tamilActionLabel: "மருதம் காண்க",
  },
  {
    id: "atlas-entity",
    index: "11",
    fileTag: "atlas-core.ts",
    title: "Memory & Energy Entity",
    tamilTitle: "நினைவக & ஆற்றல் வடிவம்",
    caption:
      "Visual study of the autonomous state field responding to listening, reasoning, and speech synthesis queues.",
    tamilCaption:
      "கேட்டல், சிந்தித்தல் மற்றும் பேசுதல் நிலைகளுக்கேற்ப மாறும் தன்னாட்சி ஆற்றல் வடிவம்.",
    category: "Visual Study",
    tamilCategory: "காட்சி ஆய்வு",
    image: "/assets/showcase/atlas-entity.jpg",
    ratio: 1.6,
    monumentId: "darasuram",
    href: "/projects/atlas",
    actionLabel: "Open Atlas",
    tamilActionLabel: "அட்லஸ் காண்க",
  },
  {
    id: "tartarus-workspace",
    index: "12",
    fileTag: "terminal-dock.tsx",
    title: "Multi-Agent Workspace",
    tamilTitle: "பல-முகவர் பணியிடம்",
    caption:
      "Unified terminal output themes, live agent dispatch controls, and sandboxed project directory selection.",
    tamilCaption:
      "டெர்மினல் தீம்கள், முகவர் கட்டுப்பாடுகள் மற்றும் பாதுகாப்பான திட்டக் கோப்புறை இணைப்பு.",
    category: "Agent Workspace",
    tamilCategory: "முகவர் பணியிடம்",
    image: "/assets/showcase/tartarus-workspace.jpg",
    ratio: 1.78,
    monumentId: "gopuram",
    href: "/projects/tartarus",
    actionLabel: "Open Tartarus",
    tamilActionLabel: "டார்டரஸ் காண்க",
  },
];

const WEB_WORK_MONUMENTS: Record<string, TamilMonumentId> = {
  "shader-medic": "brihadeeswarar",
  cookebyte: "mandapam",
  "creamy-scroll-story": "mahabalipuram",
};

const WEB_WORK_FILE_TAGS: Record<string, string> = {
  "shader-medic": "shadermedic.vercel.app",
  cookebyte: "cookebyte.vercel.app",
  "creamy-scroll-story": "palanidairy.vercel.app",
};

const MAIN_PROJECT_MONUMENTS: Record<string, TamilMonumentId> = {
  atlas: "gopuram",
  marudham: "kallanai",
  tartarus: "darasuram",
};

interface MainPreviewMeta {
  id: string;
  fileTag: string;
  title: string;
  tamilTitle: string;
  caption: string;
  tamilCaption: string;
  image: string;
  ratio: number;
}

const MAIN_PROJECT_PREVIEWS: Record<string, [MainPreviewMeta, MainPreviewMeta]> = {
  atlas: [
    {
      id: "atlas-preview-1",
      fileTag: "atlas-orb.exe",
      title: "ATLAS Smoked-Glass Orb",
      tamilTitle: "அட்லஸ் 5-நிலை Orb",
      caption:
        "Five-state runtime sphere built with Electron 34, local LLM abstraction, and electric cobalt orbital rings.",
      tamilCaption:
        "Electron 34 மற்றும் உள்ளூர் LLM கட்டமைப்புடன் இயங்கும் 5-நிலை கண்ணாடி Orb நுண்ணறிவு.",
      image: "/assets/showcase/atlas-orb-sanctum.jpg",
      ratio: 1.5,
    },
    {
      id: "atlas-preview-2",
      fileTag: "atlas-ui.oklch",
      title: "OKLCH Desktop Shell",
      tamilTitle: "OKLCH டெஸ்க்டாப் தளம்",
      caption:
        "Sandboxed desktop companion shell with strict IPC contracts, memory intelligence, and calm dark typography.",
      tamilCaption:
        "பாதுகாப்பான IPC வரம்புகளும் தெளிவான கருப்பு-நீல வடிவமைப்பும் கொண்ட டெஸ்க்டாப் துணைவர்.",
      image: "/assets/showcase/atlas-glass-runtime.jpg",
      ratio: 1.78,
    },
  ],
  marudham: [
    {
      id: "marudham-preview-1",
      fileTag: "marudham-farm.ue5",
      title: "Marudham Ancestral Farmstead",
      tamilTitle: "மருதம் மூதாதையர் பண்ணை",
      caption:
        "Terracotta Odu rooftops, sky-mirror paddy fields, and an Umblachery draft bull rooted in rural Tamil Nadu.",
      tamilCaption:
        "ஓடு வேய்ந்த கூரைகள், நீர் நிறைந்த வயல்கள் மற்றும் உம்பளச்சேரி உழவுக் காளையுடன் உருவாகும் மருதம் உலகம்.",
      image: "/assets/showcase/marudham-farmstead.jpg",
      ratio: 1.78,
    },
    {
      id: "marudham-preview-2",
      fileTag: "thalaivai-sluice.ue5",
      title: "Thalaivai River Sluice",
      tamilTitle: "தலைவாய் மதகு நீர்ப்பாசனம்",
      caption:
        "Gravity-fed river intake hydraulics and granite Thoombu Kal valve turns inspired by Kaveri delta engineering.",
      tamilCaption:
        "காவிரிப் படுகை நீர் மேலாண்மையிலிருந்து உருவான தலைவாய் மதகும் தும்புக்கல் வால்வு அமைப்பும்.",
      image: "/assets/showcase/marudham-thalaivai.jpg",
      ratio: 1.78,
    },
  ],
  tartarus: [
    {
      id: "tartarus-preview-1",
      fileTag: "olympus-arena.p4",
      title: "Cyber-Olympus 2.5D Arena",
      tamilTitle: "சைபர்-ஒலிம்பஸ் வட்ட அரங்கம்",
      caption:
        "Seven specialized 48px pixel agents orchestrated on a circular obsidian-and-marble sanctum.",
      tamilCaption:
        "வட்டக் கல் அரங்கில் ஒருங்கிணைக்கப்படும் 7 சிறப்பு பிக்சல் AI முகவர்கள்.",
      image: "/assets/showcase/tartarus-olympus-arena.jpg",
      ratio: 1.6,
    },
    {
      id: "tartarus-preview-2",
      fileTag: "tartarus-ws.rs",
      title: "Command Bridge Workspace",
      tamilTitle: "கட்டுப்பாட்டுப் பலகை",
      caption:
        "Tauri v2 shell paired with a Python FastAPI WebSocket sidecar and loopback-verified agent transport.",
      tamilCaption:
        "Tauri v2 மற்றும் FastAPI WebSocket இணைப்பால் இயங்கும் பாதுகாப்பான முகவர் கட்டமைப்பு.",
      image: "/assets/showcase/tartarus-cyber-command.jpg",
      ratio: 1.78,
    },
  ],
};

function buildMandapamStops(): MandapamStop[] {
  const stops: MandapamStop[] = [];
  let seq = 0;
  const nextIndex = () => String(++seq).padStart(2, "0");

  // Wing I: Small Projects (3 websites) — entered directly after passing through the Hero entry gopuram portal
  webWorks.forEach((site, idx) => {
    const monumentId = WEB_WORK_MONUMENTS[site.slug] ?? "brihadeeswarar";
    stops.push({
      kind: "info",
      id: `web-info-${site.slug}`,
      wing: "web",
      projectNumber: site.number,
      index: nextIndex(),
      slug: site.slug,
      title: site.name,
      tamilTitle: site.tamilName,
      category: site.category,
      tamilCategory: site.tamilCategory,
      description: site.description,
      tamilDescription: site.tamilDescription,
      highlight: site.highlightText,
      tags: site.tags.slice(0, 4),
      metaLine: `${site.domain} · ${site.highlightCode}`,
      tamilMetaLine: `${site.domain} · ${site.highlightCode}`,
      primaryHref: site.url,
      primaryLabel: "Visit live site",
      tamilPrimaryLabel: "தளம் திறக்கவும்",
      primaryExternal: true,
      secondaryHref: site.repositoryUrl,
      secondaryLabel: site.repositoryUrl ? "Source" : undefined,
      tamilSecondaryLabel: site.repositoryUrl ? "மூலக் குறியீடு" : undefined,
      monumentId,
    });

    stops.push({
      kind: "preview",
      id: `web-preview-${site.slug}`,
      wing: "web",
      index: nextIndex(),
      previewNumber: "01",
      previewTotal: "01",
      fileTag: WEB_WORK_FILE_TAGS[site.slug] ?? site.domain,
      projectTitle: site.name,
      tamilProjectTitle: site.tamilName,
      title: `${site.name} Preview`,
      tamilTitle: `${site.tamilName} முன்னோட்டம்`,
      caption: site.highlightText,
      tamilCaption: site.tamilDescription,
      image: site.previewImage,
      ratio: 1.78,
      monumentId,
      href: site.url,
      external: true,
      actionLabel: `Visit ${site.name}`,
      tamilActionLabel: "தளம் திறக்கவும்",
      side: idx % 2 === 0 ? "right" : "left",
    });
  });

  // Stop 7: Second pure-art Thanjavur inner gopuram dividing Web Works from Main Projects
  stops.push({
    kind: "arch",
    id: "main-arch",
    archRole: "divider",
    index: "II",
    image: MANDAPAM_TEXTURES.innerArch,
    wingLabel: "Second Gopuram · Main Hall",
    tamilWingLabel: "இரண்டாம் கோபுரம் · முதன்மை மண்டபம்",
    title: "Major Projects",
    tamilTitle: "முதன்மைப் படைப்புகள்",
    subtitle: "Pass through the inner gopuram to enter the flagship worlds & systems",
    tamilSubtitle: "முதன்மை விளையாட்டுகள் மற்றும் அமைப்புகளைக் காண இரண்டாம் கோபுரத்தைக் கடக்கவும்",
    monumentId: "gopuram",
  });

  // Wing II: Main Projects (3 flagship builds) — Info Panel -> Preview 1 -> Preview 2 each
  projects.forEach((project) => {
    const monumentId = MAIN_PROJECT_MONUMENTS[project.slug] ?? "mandapam";
    const pair = MAIN_PROJECT_PREVIEWS[project.slug];
    stops.push({
      kind: "info",
      id: `main-info-${project.slug}`,
      wing: "main",
      projectNumber: project.number,
      index: nextIndex(),
      slug: project.slug,
      title: project.name,
      tamilTitle: project.tamilName,
      category: project.status.replace(/\s+\/\s+/g, " · "),
      tamilCategory: project.tamilStatus.replace(/\s+\/\s+/g, " · "),
      description: project.description,
      tamilDescription: project.tamilDescription,
      highlight: project.repoData?.validationSummary ?? project.badgeText,
      tags: project.tags.slice(0, 4),
      metaLine: project.badgeText,
      tamilMetaLine: project.tamilBadgeText,
      primaryHref: project.route,
      primaryLabel: `Open ${project.name}`,
      tamilPrimaryLabel: `${project.tamilName} காண்க`,
      primaryExternal: false,
      secondaryHref: project.repositoryUrl ?? project.liveUrl,
      secondaryLabel: project.repositoryUrl ? "GitHub" : project.liveUrl ? "Design Bible" : undefined,
      tamilSecondaryLabel: project.repositoryUrl ? "GitHub" : project.liveUrl ? "வடிவமைப்பு ஆவணம்" : undefined,
      monumentId,
    });

    pair.forEach((meta, pIdx) => {
      stops.push({
        kind: "preview",
        id: meta.id,
        wing: "main",
        index: nextIndex(),
        previewNumber: String(pIdx + 1).padStart(2, "0"),
        previewTotal: "02",
        fileTag: meta.fileTag,
        projectTitle: project.name,
        tamilProjectTitle: project.tamilName,
        title: meta.title,
        tamilTitle: meta.tamilTitle,
        caption: meta.caption,
        tamilCaption: meta.tamilCaption,
        image: meta.image,
        ratio: meta.ratio,
        monumentId,
        href: project.route,
        external: false,
        actionLabel: `Open ${project.name}`,
        tamilActionLabel: `${project.tamilName} காண்க`,
        side: pIdx === 0 ? "right" : "left",
      });
    });
  });

  return stops;
}

export const MANDAPAM_STOPS: MandapamStop[] = buildMandapamStops();

export const MANDAPAM_PREVIEW_STOPS: MandapamPreviewStop[] = MANDAPAM_STOPS.filter(
  (stop): stop is MandapamPreviewStop => stop.kind === "preview"
);

export const MANDAPAM_SECOND_ARCH_INDEX = MANDAPAM_STOPS.findIndex(
  (stop) => stop.kind === "arch" && stop.archRole === "divider"
);

export interface ShowroomScrollState {
  activeIndex: number;
  segmentProgress: number;
  normalizedProgress: number;
}

export function computeShowroomProgress(
  scrollOffset: number,
  segmentHeight: number,
  totalStops: number
): ShowroomScrollState {
  if (totalStops <= 1 || segmentHeight <= 0) {
    return { activeIndex: 0, segmentProgress: 0, normalizedProgress: 0 };
  }
  const maxOffset = segmentHeight * (totalStops - 1);
  const clampedOffset = Math.max(0, Math.min(scrollOffset, maxOffset));
  const rawIndex = clampedOffset / segmentHeight;
  const activeIndex = Math.max(
    0,
    Math.min(totalStops - 1, Math.round(rawIndex))
  );
  const segmentFloor = Math.floor(rawIndex);
  const segmentProgress = Math.max(0, Math.min(1, rawIndex - segmentFloor));
  const normalizedProgress = maxOffset > 0 ? clampedOffset / maxOffset : 0;

  return { activeIndex, segmentProgress, normalizedProgress };
}

export interface MandapamStandState {
  segmentUnits: number;
  standThresholdUnits: number;
  prevIndex: number;
  nextIndex: number;
  distFromPrevUnits: number;
  distToFrontUnits: number;
  standingAt: "previous" | "front" | "between";
  effectiveStopFloat: number;
  effectiveNormalizedProgress: number;
}

/**
 * Models each adjacent panel span as 10 units (0 at previous panel, 10 at front panel).
 * Whenever the user is within 0.1 units of the previous panel (u <= 0.1) or within
 * 0.1 units of the front panel (10 - u <= 0.1), locks progress squarely onto that panel
 * so the user stands cleanly in front of it instead of hovering slightly off-center.
 */
export function computeMandapamStandProgress(
  rawNormalizedProgress: number,
  totalStops: number,
  segmentUnits = 10,
  standThresholdUnits = 0.1
): MandapamStandState {
  const safeSegments = Math.max(1, totalStops - 1);
  if (totalStops <= 1 || segmentUnits <= 0) {
    return {
      segmentUnits,
      standThresholdUnits,
      prevIndex: 0,
      nextIndex: 0,
      distFromPrevUnits: 0,
      distToFrontUnits: 0,
      standingAt: "previous",
      effectiveStopFloat: 0,
      effectiveNormalizedProgress: 0,
    };
  }

  const p = clamp01(rawNormalizedProgress);
  const rawStop = p * safeSegments;
  if (rawStop >= safeSegments) {
    const last = safeSegments;
    return {
      segmentUnits,
      standThresholdUnits,
      prevIndex: last,
      nextIndex: last,
      distFromPrevUnits: 0,
      distToFrontUnits: 0,
      standingAt: "front",
      effectiveStopFloat: last,
      effectiveNormalizedProgress: 1,
    };
  }

  const prevIndex = Math.floor(rawStop);
  const nextIndex = Math.min(safeSegments, prevIndex + 1);
  const frac = rawStop - prevIndex;
  const distFromPrevUnits = Number((frac * segmentUnits).toFixed(4));
  const distToFrontUnits = Number(((1 - frac) * segmentUnits).toFixed(4));
  const safeThreshold = Math.max(0, Math.min(segmentUnits * 0.45, standThresholdUnits));

  if (distFromPrevUnits <= safeThreshold) {
    return {
      segmentUnits,
      standThresholdUnits: safeThreshold,
      prevIndex,
      nextIndex,
      distFromPrevUnits,
      distToFrontUnits,
      standingAt: "previous",
      effectiveStopFloat: prevIndex,
      effectiveNormalizedProgress: Number((prevIndex / safeSegments).toFixed(6)),
    };
  }

  if (distToFrontUnits <= safeThreshold) {
    return {
      segmentUnits,
      standThresholdUnits: safeThreshold,
      prevIndex,
      nextIndex,
      distFromPrevUnits,
      distToFrontUnits,
      standingAt: "front",
      effectiveStopFloat: nextIndex,
      effectiveNormalizedProgress: Number((nextIndex / safeSegments).toFixed(6)),
    };
  }

  const usableSpan = segmentUnits - safeThreshold * 2;
  const travelFrac = usableSpan > 0 ? (distFromPrevUnits - safeThreshold) / usableSpan : frac;
  const effectiveStopFloat = prevIndex + clamp01(travelFrac);

  return {
    segmentUnits,
    standThresholdUnits: safeThreshold,
    prevIndex,
    nextIndex,
    distFromPrevUnits,
    distToFrontUnits,
    standingAt: "between",
    effectiveStopFloat: Number(effectiveStopFloat.toFixed(5)),
    effectiveNormalizedProgress: Number((effectiveStopFloat / safeSegments).toFixed(6)),
  };
}

export interface MandapamPlatePresentation {
  relZ: number;
  visible: boolean;
  focus: number;
  opacity: number;
  burinPx: number;
  side: "left" | "right";
  isActive: boolean;
  dodgeX: number;
  dodgeYawDeg: number;
  collisionT: number;
}

export function computeMandapamBayZ(
  bayIndex: number,
  camZ: number,
  bayLength: number,
  bayCount: number
): number {
  const totalLength = bayLength * bayCount;
  if (totalLength <= 0) return 0;
  const rawRel = (-bayIndex * bayLength + camZ) % totalLength;
  const posRel = ((rawRel % totalLength) + totalLength) % totalLength;
  return posRel > bayLength * 0.72 ? posRel - totalLength : posRel;
}

export function computePlatePresentation(
  plateIndex: number,
  camZ: number,
  plateSpacing: number,
  anchorZ = -340,
  dodgeDir?: -1 | 1
): MandapamPlatePresentation {
  const plateZ = -plateIndex * plateSpacing + anchorZ;
  const relZ = plateZ + camZ;
  const distFromAnchor = Math.abs(relZ - anchorZ);
  const focus = Math.max(0, Math.min(1, 1 - distFromAnchor / (plateSpacing * 0.85)));
  const visible = relZ <= 420 && relZ >= -3600;

  const side: "left" | "right" = plateIndex % 2 === 0 ? "right" : "left";
  const resolvedDir: -1 | 1 = dodgeDir ?? (side === "left" ? -1 : 1);

  // Collision avoidance: panels hold steady while approached or stood in front, then yield
  // sideways out of the central camera aisle instead of colliding/clipping through the lens.
  const collisionStartZ = anchorZ + 45;
  const collisionSpanZ = Math.max(220, plateSpacing * 0.28);
  const collisionRaw = relZ > collisionStartZ ? (relZ - collisionStartZ) / collisionSpanZ : 0;
  const collisionT = Number(smoothstep(collisionRaw).toFixed(3));
  const dodgeX = Number((resolvedDir * 940 * collisionT).toFixed(1));
  const dodgeYawDeg = Number((-resolvedDir * 24 * collisionT).toFixed(2));

  const depthFade =
    relZ < anchorZ
      ? Math.max(0.18, 1 - (anchorZ - relZ) / 3400)
      : relZ <= anchorZ + 220
        ? 1 - 0.14 * collisionT
        : Math.max(0, 0.86 - (relZ - (anchorZ + 220)) / 360);
  const opacity = visible ? Number(Math.max(0, Math.min(1, depthFade)).toFixed(3)) : 0;
  const burinPx = Number((Math.pow(focus, 1.35) * 4).toFixed(2));
  const isActive = distFromAnchor < plateSpacing * 0.48 && collisionT < 0.25;

  return {
    relZ,
    visible,
    focus,
    opacity,
    burinPx,
    side,
    isActive,
    dodgeX,
    dodgeYawDeg,
    collisionT,
  };
}

export interface MandapamArchPresentation {
  relZ: number;
  visible: boolean;
  opacity: number;
  focus: number;
  isActive: boolean;
  gateScale: number;
  backdropOpacity: number;
  doorVeilOpacity: number;
}

/**
 * Positions the dividing Thanjavur inner gopuram cleanly across the corridor with an
 * opaque obsidian surround while viewed, then zooms exponentially around the exact
 * rectangular doorway center so the user passes straight through the gate itself.
 */
export function computeArchPresentation(
  stopIndex: number,
  camZ: number,
  spacing: number,
  anchorZ = -260
): MandapamArchPresentation {
  const archZ = -stopIndex * spacing + anchorZ;
  const relZ = archZ + camZ;
  const visible = relZ <= 920 && relZ >= -3800;
  const distFromAnchor = Math.abs(relZ - anchorZ);
  const focus = Math.max(0, Math.min(1, 1 - distFromAnchor / (spacing * 0.72)));

  let opacity = 0;
  let gateScale = 1;
  let backdropOpacity = 0;
  let doorVeilOpacity = 1;

  if (visible) {
    if (relZ <= anchorZ) {
      // Approaching the gopuram: reach solid opacity=1 and seal upper wings well ahead of arrival
      // so corridor side walls never silhouette awkwardly behind the roof cornice.
      const dist = anchorZ - relZ;
      opacity = dist <= spacing * 0.55 ? 1 : Math.max(0.28, 1 - (dist - spacing * 0.55) / 2800);
      const sealT = Math.max(0, Math.min(1, 1 - Math.max(0, dist - 220) / (spacing * 0.65)));
      backdropOpacity = Number((sealT * sealT * (3 - 2 * sealT)).toFixed(3));
      doorVeilOpacity = 0.96;
      gateScale = 1;
    } else {
      // Crossing forward through the rectangular doorway gate (scale grows around doorway origin)
      const passT = Math.max(0, Math.min(1, (relZ - anchorZ) / 680));
      gateScale = Number(Math.pow(13.5, Math.pow(passT, 1.15)).toFixed(3));
      // Keep gopuram stone jambs crisp until they sweep past the viewport edges
      opacity = passT < 0.78 ? 1 : Number(Math.max(0, 1 - (passT - 0.78) / 0.22).toFixed(3));
      // Lift the opaque surrounding matte cleanly as the doorway fills the viewport
      backdropOpacity = Number(Math.max(0, 1 - Math.max(0, passT - 0.28) / 0.56).toFixed(3));
      // Reveal the Main Projects hall inside the doorway right as the user steps through
      doorVeilOpacity = Number(Math.max(0, 1 - Math.max(0, passT - 0.08) / 0.52).toFixed(3));
    }
  }

  return {
    relZ,
    visible,
    opacity: Number(Math.max(0, Math.min(1, opacity)).toFixed(3)),
    focus: Number(focus.toFixed(3)),
    isActive: distFromAnchor < spacing * 0.48,
    gateScale,
    backdropOpacity,
    doorVeilOpacity,
  };
}

/**
 * Gates visibility of Wing II (Major Projects) until the camera passes near/through
 * the second Kovil dividing gopuram, preserving the reveal of the main hall.
 */
export function computeWingGateAlpha(
  stopIndex: number,
  camZ: number,
  spacing: number,
  dividerIndex: number
): number {
  if (dividerIndex < 0 || stopIndex <= dividerIndex) return 1;
  const dividerCamZ = dividerIndex * spacing;
  const revealStart = dividerCamZ + spacing * 0.14;
  const revealEnd = dividerCamZ + spacing * 0.68;
  if (camZ <= revealStart) return 0;
  if (camZ >= revealEnd) return 1;
  return Number(((camZ - revealStart) / (revealEnd - revealStart)).toFixed(3));
}

export interface HeroGopuramStageState {
  phase: "hero" | "rise" | "coscroll" | "enter" | "done";
  heroOffsetVh: number;
  heroOpacity: number;
  gopuramTopVh: number;
  gopuramScale: number;
  voidBackdropOpacity: number;
  doorVeilOpacity: number;
  portalOpacity: number;
  plaqueOpacity: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

/**
 * Pure 4-beat scroll choreography connecting the Hero ("main page") to the Mandapam:
 * - p = 0.00: Hero rests cleanly with zero gopuram visible.
 * - p = 0.00..0.34 ("rise"): Hero stays pinned while the tall Thanjavur gopuram rises
 *   from below until half the Hero is covered and the top spire overlaps the lower Hero.
 * - p = 0.34..0.60 ("coscroll"): Hero scrolls out & fades completely before late coscroll
 *   so zero fragments leak behind the parapet sky; gopuram scales smoothly as the doorway
 *   centers at 50vh and opens into the warm Mandapam ahead.
 * - p = 0.60..1.00 ("enter"): Gopuram scales exponentially around the exact rectangular
 *   doorway center so the user passes straight through the gate into the live Mandapam.
 */
export function computeHeroGopuramStage(rawProgress: number): HeroGopuramStageState {
  const p = clamp01(rawProgress);

  if (p <= 0.0005) {
    return {
      phase: "hero",
      heroOffsetVh: 0,
      heroOpacity: 1,
      gopuramTopVh: 108,
      gopuramScale: 1,
      voidBackdropOpacity: 0,
      doorVeilOpacity: 1,
      portalOpacity: 1,
      plaqueOpacity: 0,
    };
  }

  // Beat 1: Rise from below viewport (108svh) up to overlapping half the Hero (4svh top spire)
  if (p < 0.34) {
    const t = smoothstep(p / 0.34);
    return {
      phase: "rise",
      heroOffsetVh: 0,
      heroOpacity: 1,
      gopuramTopVh: Number((108 - t * 104).toFixed(2)),
      gopuramScale: 1,
      voidBackdropOpacity: 0,
      doorVeilOpacity: 1,
      portalOpacity: 1,
      plaqueOpacity: Number(smoothstep((t - 0.62) / 0.38).toFixed(3)),
    };
  }

  // Beat 2: Hero exits & fades cleanly while obsidian sky seals around the tower,
  // gopuram expands to keep stone plinth grounded to bottom of viewport, and doorway opens.
  if (p < 0.60) {
    const t = smoothstep((p - 0.34) / 0.26);
    const heroOffsetVh = -t * 116;
    const heroOpacity = 1 - smoothstep((t - 0.06) / 0.36);
    const gopuramTopVh = 4 - t * 47; // blended dynamically against floor-clamp in component
    const gopuramScale = Math.pow(2.85, t);
    const voidBackdropOpacity = smoothstep(t / 0.38);
    const doorVeilOpacity = 1 - smoothstep((t - 0.46) / 0.52);
    return {
      phase: "coscroll",
      heroOffsetVh: Number(heroOffsetVh.toFixed(2)),
      heroOpacity: Number(heroOpacity.toFixed(3)),
      gopuramTopVh: Number(gopuramTopVh.toFixed(2)),
      gopuramScale: Number(gopuramScale.toFixed(3)),
      voidBackdropOpacity: Number(voidBackdropOpacity.toFixed(3)),
      doorVeilOpacity: Number(doorVeilOpacity.toFixed(3)),
      portalOpacity: 1,
      plaqueOpacity: Number((1 - smoothstep(t / 0.42)).toFixed(3)),
    };
  }

  // Beat 3: Pass straight through the giant rectangular gate doorway into the Mandapam
  if (p < 0.999) {
    const t = clamp01((p - 0.60) / 0.40);
    const easedScale = 2.85 * Math.pow(8.0, Math.pow(t, 1.12));
    // Fade the solid black surround cleanly as the expanding doorway fills the viewport
    const voidBackdropOpacity = 1 - smoothstep((t - 0.42) / 0.48);
    const portalOpacity = t < 0.82 ? 1 : 1 - smoothstep((t - 0.82) / 0.18);
    return {
      phase: "enter",
      heroOffsetVh: -114,
      heroOpacity: 0,
      gopuramTopVh: -43,
      gopuramScale: Number(easedScale.toFixed(3)),
      voidBackdropOpacity: Number(voidBackdropOpacity.toFixed(3)),
      doorVeilOpacity: 0,
      portalOpacity: Number(portalOpacity.toFixed(3)),
      plaqueOpacity: 0,
    };
  }

  return {
    phase: "done",
    heroOffsetVh: -114,
    heroOpacity: 0,
    gopuramTopVh: -43,
    gopuramScale: 22.8,
    voidBackdropOpacity: 0,
    doorVeilOpacity: 0,
    portalOpacity: 0,
    plaqueOpacity: 0,
  };
}
