import type { RepoLanguageSegment } from "./githubRepos";

export type WebWork = {
  number: string;
  slug: "shader-medic" | "cookebyte" | "creamy-scroll-story";
  name: string;
  tamilName: string;
  category: string;
  tamilCategory: string;
  url: string;
  domain: string;
  repositoryUrl?: string;
  repositoryHandle?: string;
  description: string;
  tamilDescription: string;
  tags: string[];
  highlightCode: string;
  highlightText: string;
  languages?: RepoLanguageSegment[];
  previewImage: string;
  previewAlt: string;
};

export const webWorks: WebWork[] = [
  {
    number: "01",
    slug: "shader-medic",
    name: "SHADER MEDIC",
    tamilName: "ஷேடர் மெடிக்",
    category: "AI SHADER IDE",
    tamilCategory: "AI ஷேடர் IDE",
    url: "https://shadermedic.vercel.app/",
    domain: "shadermedic.vercel.app",
    repositoryUrl: "https://github.com/Joshua-zlitch/Shader_Medic",
    repositoryHandle: "Joshua-zlitch/Shader_Medic",
    description:
      "AI-powered shader debugging assistant and full IDE workspace for game developers and technical artists. Understand, diagnose, fix, and verify Godot, Unity URP, Unreal Engine, and GLSL shaders.",
    tamilDescription:
      "விளையாட்டு உருவாக்குநர்களுக்கான AI ஷேடர் பிழைதிருத்தும் உதவியாளரும் முழு IDE பணியிடமும். Godot, Unity URP, Unreal Engine மற்றும் GLSL ஷேடர்களை ஆராய்ந்து சரி செய்கிறது.",
    tags: ["GODOT .GDSHADER", "UNITY URP", "UNREAL .USF", "GLSL / HLSL"],
    highlightCode: "5 SHADERS",
    highlightText: "Assistant Mode · Full IDE · Godot → URP Porting",
    languages: [
      { name: "TypeScript", percentage: 72, color: "#3b82f6" },
      { name: "GLSL / HLSL", percentage: 20, color: "#4ecdc4" },
      { name: "CSS", percentage: 8, color: "#7f63d8" },
    ],
    previewImage: "/assets/webworks/shadermedic.png",
    previewAlt: "ShaderMedic live workspace showing Assistant Mode and 5 target shader files",
  },
  {
    number: "02",
    slug: "cookebyte",
    name: "COOKEBYTE",
    tamilName: "குக்பைட்",
    category: "RETAIL STUDIO",
    tamilCategory: "வணிக வடிவமைப்பு",
    url: "https://cooke-byte-portfolio.vercel.app/",
    domain: "cooke-byte-portfolio.vercel.app",
    description:
      "Interactive studio showcase for local retail brands — pairing shop-window scroll choreography, custom web engineering, and bold video campaigns built to stop the scroll.",
    tamilDescription:
      "உள்ளூர் வணிகங்களுக்கான ஊடாடும் வலைத்தளங்கள், ஸ்க்ரோல் காட்சி அமைப்புகள் மற்றும் விளம்பர வீடியோக்களை உருவாக்கும் படைப்பு ஸ்டுடியோ தளம்.",
    tags: ["WEB DESIGN", "SCROLL CHOREOGRAPHY", "RETAIL ADS", "BRAND IDENTITY"],
    highlightCode: "STUDIO",
    highlightText: "Shop-window entry gate · Campaigns · Video & Web",
    previewImage: "/assets/webworks/cookebyte.png",
    previewAlt: "CookeByte live portfolio showcasing websites and advertising for retail",
  },
  {
    number: "03",
    slug: "creamy-scroll-story",
    name: "CREAMY SCROLL STORY",
    tamilName: "பழனி பால்பண்ணை",
    category: "EDITORIAL STOREFRONT",
    tamilCategory: "வணிக வலைத்தளம்",
    url: "https://creamy-scroll-story.vercel.app/",
    domain: "creamy-scroll-story.vercel.app",
    description:
      "Palani Dairy interactive web storefront ('Supplying Calcium With Care and Love') featuring customer sign-in, curated dairy catalog, cart & order history, and a store admin portal.",
    tamilDescription:
      "பழனி பால்பண்ணைக்கான ஊடாடும் வணிக வலைத்தளம் — வாடிக்கையாளர் உள்நுழைவு, தயாரிப்புப் பட்டியல், கூடை, ஆர்டர் வரலாறு மற்றும் நிர்வாகப் பலகையுடன்.",
    tags: ["SCROLL STORY", "STOREFRONT", "ORDER TRACKING", "ADMIN PORTAL"],
    highlightCode: "STOREFRONT",
    highlightText: "Customer Sign-In · Cart · Order History · Admin Portal",
    previewImage: "/assets/webworks/creamy-scroll-story.png",
    previewAlt: "Palani Dairy Creamy Scroll Story storefront sign-in and navigation preview",
  },
];
