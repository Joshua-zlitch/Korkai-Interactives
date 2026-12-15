# TODO

## Bilingual navigation and hero
- [x] Navbar displays the KORKAI / கொற்கை wordmark, GAMES / விளையாட்டுகள், PROJECTS / திட்டங்கள், and COMMUNITY / சமூகம் links, plus a functional ENG / தமிழ் language toggle.
- [x] Hero displays “BUILDING WORLDS. BREAKING LIMITS.”, its Tamil counterpart “உலகங்களை உருவாக்குவோம். எல்லைகளை உடைப்போம்.”, and the bio “Independent game studio & creative tech collective. We build systems that push hardware and stories that stay with you.”
- [x] Primary CTA is EXPLORE GAMES / விளையாடவும் and takes visitors to the project lineup; secondary CTA is JOIN DISCORD.
- [x] Language switching updates bilingual interface content between English and Tamil while preserving project names and technical terminology appropriately.

## Coastal Command Console
- [x] Show the copyable command `$ curl -fsSL https://korkai.dev/play | bash` in the Coastal Command Console.
- [x] Show live-style text feeds `LEOD: PM` and `LPCR: PM`.
- [x] Copy control is keyboard-operable and provides copy-command feedback.

## Project lineup
- [x] “The Lineup / எங்களின் படைப்புகள்” presents three projects: ATLAS / அட்லஸ் with “Cinematic 3D energy entity and motion rendering engine.” and “பிரம்மாண்டமான 3D ஆற்றல் மற்றும் மோஷன் ரெண்டரிங் தொழில்நுட்பம்.”; tags [3D RENDERING] [MOTION DESIGN].
- [x] MARUDHAM / மருதம் has “Systemic survival and homesteading rooted in deep agricultural mechanics.” and “விவசாயம் மற்றும் உயிர்வாழும் சவால்களை அடிப்படையாகக் கொண்ட விளையாட்டு.”; tags [UNREAL ENGINE 5] [SURVIVAL].
- [x] PROJECT TARTARUS / ப்ராஜெக்ட் டார்டரஸ் has “Multi-agent Phaser.js AI arena with real-time Gemini LLM websockets.” and “செயற்கை நுண்ணறிவு மற்றும் ரியல்-டைம் வெப்சாக்கெட் கொண்ட களம்.”; tags [PHASER.JS] [FASTAPI].

## Engine Room
- [x] “Engine Room / தொழில்நுட்பம்” presents #1 Survive (Systemic Worlds): Core Unreal Engine mechanics, hunger/thirst/health architectures, and seasonal crop cycles.
- [x] It presents #2 Connect (AI & WebSockets): FastAPI backend and Gemini LLM WebSocket integrations powering the arenas.
- [x] It presents #3 Automate (Hardware & IoT): Full-stack hardware capabilities, including custom ESP32 regulators and standalone GSM motor starters.

## Community footer and responsive behavior
- [x] Footer offers Discord, GitHub, Steam, and YouTube links or icons and the tagline “Built with pride in Trichy, Tamil Nadu | © 2026 KORKAI INTERACTIVES. Zero bloat.”
- [x] Section navigation and calls to action work, including a Discord external destination and the EXPLORE GAMES / விளையாடவும் action leading to the project lineup.
- [x] Interactions are responsive and accessible on desktop and mobile, including keyboard-operable controls, visible focus states, and readable code.

## Opening intro sequence
- [x] When the website first opens, show a full-screen intro loader before revealing the main content, using Deep Indigo Sea (#0D1B2A) as the background and the geometric Korkai boat logo centered on screen.
- [x] Animate the boat logo with a smooth 2.5D glowing pulse or neon-draw effect using Terracotta Rust (#E76F51) and Imperial Gold (#FFB703).
- [x] Below the logo, show a minimal terminal-style loading animation that types “BOOTING KORKAI_ENV...” and then advances a loading bar to 100%.
- [x] Once loading reaches 100%, smoothly slide the full-screen loading overlay upward or fade it away to reveal the main hero underneath.

## Intro overlay timing refinement
- [x] Heavily blur and obscure the website behind the full-screen intro overlay with a backdrop blur of approximately 24px or more.
- [x] Keep the boat logo fully visible above the KORKAI wordmark and terminal from 0% progress, pulsing and glowing continuously throughout loading until it reaches 100%.

## Project lineup refresh and detail routes
- [x] ATLAS / அட்லஸ் retains the existing site description and tags at the user's direction to leave the private repository untouched; its EXPLORE / விளையாடவும் button routes to `/projects/atlas`.
- [x] MARUDHAM / மருதம் description is exactly “3D homestead survival game built in Unreal Engine 5. Set on Aethelgard Island, featuring deep seasonal crop agriculture, core hunger/thirst/health mechanics, blueprint-driven sluice gates, and active village trading routes across Oakvale, Riverfall, and Cove Point.”; Tamil description is exactly “விவசாயம் மற்றும் உயிர்வாழும் சவால்களை அடிப்படையாகக் கொண்ட Unreal Engine 5 விளையாட்டு.”; tags are [UNREAL ENGINE 5] [SURVIVAL] [HOMESTEAD]; Explore routes to `/projects/marudham`.
- [x] PROJECT TARTARUS / ப்ராஜெக்ட் டார்டரஸ் card description, primary tech stack tags, and repository metadata come from `https://github.com/Joshua-zlitch/Project-Tartarus.git`; its EXPLORE / விளையாடவும் button routes to `/projects/tartarus`.
- [x] Project descriptions and tech tags wrap within the 2.5D cards at desktop and mobile widths, and all three EXPLORE / விளையாடவும் buttons point to their specified project routes.

## Hero text effect and staggered mobile navigation
- [x] Use the supplied TechText effect for the English and Tamil hero headline lines, with responsive sizing and readable brand/accent colors.
- [x] Keep the desktop navigation and ENG / தமிழ் toggle; use the supplied staggered menu as a localized mobile sidebar with KORKAI maritime styling.
- [x] Close the drawer on Escape, click-away, or link activation, restore body scrolling, and respect reduced-motion preferences.
