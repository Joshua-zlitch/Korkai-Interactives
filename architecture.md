# KORKAI Website Architecture

## Application

- Static React 19 and TypeScript frontend built with Vite and pnpm. Wouter provides client-side project detail routes; global page composition lives in `client/src/pages`.
- The Home page owns bilingual English/Tamil copy and the language toggle. Existing desktop section links remain in the header; the mobile header uses the shared `StaggeredMenu` React component.
- `TechText` is used for the two-line bilingual hero headline. Its component stylesheet controls the animated canvas typography; responsive sizing and surrounding page layout remain in `client/src/index.css`.
- `StaggeredMenu` uses GSAP for its staggered reveal, with a fixed-to-viewport animated panel and underlays styled as a compact right-side mobile drawer. The component owns Escape, outside-click, link-close, scroll-lock, and reduced-motion behavior. Localized labels are supplied from Home's active language copy.
- Project data is maintained in `client/src/lib/projects.ts`; shared detail rendering lives in `client/src/pages/ProjectDetail.tsx`.

## Visual system

- The site uses a dark maritime command-console aesthetic: muted sea-green page surfaces, Deep Indigo Sea (#0D1B2A) for the drawer, Terracotta Rust (#E76F51) and Imperial Gold (#FFB703) as interaction accents, display typography for headlines, and monospaced technical labels.
- Keep the desktop header and language switch visually stable. The mobile sidebar should read as a distinct, narrow off-canvas panel, retain contrast and visible keyboard focus, and use staggered motion only when reduced motion is not requested.
- Preserve responsive breakpoints and ensure the drawer never causes horizontal overflow or covers the language toggle when open.
