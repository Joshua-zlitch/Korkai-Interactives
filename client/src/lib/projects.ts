export type Project = {
  number: string;
  slug: string;
  route: `/projects/${string}`;
  name: string;
  tamilName: string;
  description: string;
  tamilDescription: string;
  tags: string[];
  visual: "atlas" | "marudham" | "tartarus";
  status: string;
  tamilStatus: string;
  repositoryUrl?: string;
  repositoryDescription?: string;
  repositoryLanguage?: string;
  repositoryBranch?: string;
};

export const projects: Project[] = [
  {
    number: "01",
    slug: "atlas",
    route: "/projects/atlas",
    name: "ATLAS",
    tamilName: "அட்லஸ்",
    // Retained pending access to the private repository supplied for this task.
    description: "Cinematic 3D energy entity and motion rendering engine.",
    tamilDescription: "பிரம்மாண்டமான 3D ஆற்றல் மற்றும் மோஷன் ரெண்டரிங் தொழில்நுட்பம்.",
    tags: ["3D RENDERING", "MOTION DESIGN"],
    visual: "atlas",
    status: "RENDER STUDY  /  001",
    tamilStatus: "ரெண்டர் ஆய்வு  /  001",
    repositoryUrl: "https://github.com/Joshua-zlitch/Atlas-Remake",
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
      "விவசாயம் மற்றும் உயிர்வாழும் சவால்களை அடிப்படையாகக் கொண்ட Unreal Engine 5 விளையாட்டு.",
    tags: ["UNREAL ENGINE 5", "SURVIVAL", "HOMESTEAD"],
    visual: "marudham",
    status: "FIELD NOTES  /  002",
    tamilStatus: "வயல் குறிப்புகள்  /  002",
  },
  {
    number: "03",
    slug: "tartarus",
    route: "/projects/tartarus",
    name: "PROJECT TARTARUS",
    tamilName: "ப்ராஜெக்ட் டார்டரஸ்",
    description:
      "A 2.5D top-down pixel art workspace and native desktop architecture boilerplate for AI coding agents powered by React, Phaser.js, Tauri v2, and Python FastAPI WebSockets.",
    tamilDescription:
      "React, Phaser.js, Tauri v2 மற்றும் Python FastAPI WebSockets மூலம் இயங்கும் AI coding agents-க்கான 2.5D மேல்-நோக்கு பிக்சல் கலைப் பணியிடம் மற்றும் native desktop கட்டமைப்பு.",
    tags: ["REACT", "PHASER.JS", "TAURI V2", "FASTAPI + WEBSOCKETS", "GEMINI API"],
    visual: "tartarus",
    status: "AI PLAYGROUND  /  003",
    tamilStatus: "AI PLAYGROUND  /  003",
    repositoryUrl: "https://github.com/Joshua-zlitch/Project-Tartarus",
    repositoryDescription: "AI Playground",
    repositoryLanguage: "TypeScript",
    repositoryBranch: "main",
  },
];
