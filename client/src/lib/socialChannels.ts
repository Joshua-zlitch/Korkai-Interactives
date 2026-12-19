export type SocialChannelId =
  | "discord"
  | "github"
  | "steam"
  | "itchio"
  | "instagram"
  | "portfolio";

export interface SocialChannel {
  id: SocialChannelId;
  label: string;
  tamilLabel: string;
  detail: string;
  tamilDetail: string;
  href: string;
  color: string;
}

export const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    id: "discord",
    label: "Discord",
    tamilLabel: "Discord",
    detail: "Community · Chat & devlogs",
    tamilDetail: "சமூகம் · உரையாடல் & பதிவுகள்",
    href: "https://discord.com",
    color: "#7fa8ff",
  },
  {
    id: "github",
    label: "GitHub",
    tamilLabel: "GitHub",
    detail: "Joshua-zlitch · Source code",
    tamilDetail: "Joshua-zlitch · மூலக் குறியீடு",
    href: "https://github.com/Joshua-zlitch",
    color: "#dce7e0",
  },
  {
    id: "steam",
    label: "Steam",
    tamilLabel: "Steam",
    detail: "Releases · Storefront",
    tamilDetail: "வெளியீடுகள் · விளையாட்டுத் தளம்",
    href: "https://store.steampowered.com",
    color: "#54d4b6",
  },
  {
    id: "itchio",
    label: "Itch.io",
    tamilLabel: "Itch.io",
    detail: "Playable builds & prototypes",
    tamilDetail: "விளையாடும் பதிப்புகள்",
    href: "https://itch.io",
    color: "#ec7354",
  },
  {
    id: "instagram",
    label: "Instagram",
    tamilLabel: "Instagram",
    detail: "Studio reels & WIP frames",
    tamilDetail: "காட்சிகளும் புதிய பதிவுகளும்",
    href: "https://instagram.com",
    color: "#ff93ae",
  },
  {
    id: "portfolio",
    label: "Personal Portfolio",
    tamilLabel: "தனிப்பட்ட தொகுப்பு",
    detail: "CookeByte · Joshua's work",
    tamilDetail: "CookeByte · ஜோஷுவாவின் படைப்புகள்",
    href: "https://cooke-byte-portfolio.vercel.app/",
    color: "#f4b06e",
  },
];

export function getSocialChannelById(
  id: string | null | undefined,
  channels: ReadonlyArray<SocialChannel> = SOCIAL_CHANNELS
): SocialChannel {
  return channels.find((channel) => channel.id === id) ?? channels[0];
}
