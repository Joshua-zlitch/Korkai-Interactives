import { useId, useMemo, useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  DiscordIcon,
  GameController01Icon,
  GithubIcon,
  InstagramIcon,
  User02Icon,
} from "@hugeicons/core-free-icons";
import PinCluster, { type ClusterPin } from "@/components/PinCluster";
import {
  SOCIAL_CHANNELS,
  getSocialChannelById,
  type SocialChannelId,
} from "@/lib/socialChannels";

interface SocialPinClusterProps {
  language: "en" | "ta";
}

function SteamGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5.4 7.2 10.9 5l7.5 2.7 2.9 8-6.7 4.1-2.5-2.2-2.2.7-.9 1.6-4.2-.7-2.5-3.8 1.7-6.4 1.4-1.8Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <circle cx="8.6" cy="12.1" r="1.25" fill="currentColor" />
      <circle cx="15.5" cy="12.1" r="1.25" fill="currentColor" />
    </svg>
  );
}

function ChannelIcon({ id }: { id: SocialChannelId }) {
  if (id === "discord") return <HugeiconsIcon icon={DiscordIcon} size={18} strokeWidth={1.9} />;
  if (id === "github") return <HugeiconsIcon icon={GithubIcon} size={18} strokeWidth={1.9} />;
  if (id === "steam") return <SteamGlyph />;
  if (id === "itchio") return <HugeiconsIcon icon={GameController01Icon} size={18} strokeWidth={1.9} />;
  if (id === "instagram") return <HugeiconsIcon icon={InstagramIcon} size={18} strokeWidth={1.9} />;
  return <HugeiconsIcon icon={User02Icon} size={18} strokeWidth={1.9} />;
}

function CoastalTrichyMap() {
  const gridId = useId();
  const glowId = useId();

  return (
    <svg
      viewBox="0 0 360 294"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="footer-coastal-map"
    >
      <defs>
        <pattern id={gridId} width="24" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke="rgba(226, 186, 128, 0.08)"
            strokeWidth="0.7"
          />
        </pattern>
        <radialGradient id={glowId} cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor="rgba(226, 186, 128, 0.14)" />
          <stop offset="55%" stopColor="rgba(125, 86, 184, 0.06)" />
          <stop offset="100%" stopColor="rgba(2, 3, 3, 0.78)" />
        </radialGradient>
      </defs>

      <rect width="360" height="294" fill="#050607" />
      <rect width="360" height="294" fill={`url(#${gridId})`} />

      {/* Topographic river basin curves inspired by the Kaveri delta */}
      <g fill="none" strokeLinecap="round">
        <path
          d="M -24 94 C 54 68, 124 148, 208 118 C 280 92, 324 134, 386 112"
          stroke="rgba(226, 186, 128, 0.14)"
          strokeWidth="20"
        />
        <path
          d="M -24 94 C 54 68, 124 148, 208 118 C 280 92, 324 134, 386 112"
          stroke="rgba(226, 186, 128, 0.34)"
          strokeWidth="1.2"
          strokeDasharray="4 6"
        />
        <path
          d="M -18 214 C 76 176, 162 246, 260 198 C 308 174, 342 184, 384 166"
          stroke="rgba(224, 109, 68, 0.24)"
          strokeWidth="1.2"
        />
        <circle cx="180" cy="116" r="70" stroke="rgba(236, 230, 218, 0.09)" strokeWidth="1" />
        <circle cx="180" cy="116" r="106" stroke="rgba(236, 230, 218, 0.05)" strokeWidth="1" strokeDasharray="3 7" />
        <line x1="180" y1="0" x2="180" y2="294" stroke="rgba(236, 230, 218, 0.05)" strokeWidth="1" />
        <line x1="0" y1="116" x2="360" y2="116" stroke="rgba(236, 230, 218, 0.05)" strokeWidth="1" />
      </g>

      <rect width="360" height="294" fill={`url(#${glowId})`} />

      <g
        fill="rgba(236, 230, 218, 0.42)"
        fontSize="8"
        fontFamily="DM Mono, monospace"
        letterSpacing="1.3"
      >
        <text x="14" y="20">KORKAI NODE</text>
        <text x="346" y="20" textAnchor="end">10°48′N 78°41′E</text>
      </g>
    </svg>
  );
}

export default function SocialPinCluster({ language }: SocialPinClusterProps) {
  const [selectedId, setSelectedId] = useState<SocialChannelId>("discord");

  const pins = useMemo<ClusterPin[]>(
    () =>
      SOCIAL_CHANNELS.map((channel) => ({
        id: channel.id,
        title: language === "ta" ? channel.tamilLabel : channel.label,
        detail: language === "ta" ? channel.tamilDetail : channel.detail,
        color: channel.color,
        href: channel.href,
        icon: <ChannelIcon id={channel.id} />,
      })),
    [language]
  );

  const active = useMemo(() => getSocialChannelById(selectedId), [selectedId]);

  return (
    <div
      className="footer-social-cluster"
      style={{ "--social-accent": active.color } as CSSProperties}
    >
      <div className="footer-social-cluster__head">
        <span>{language === "en" ? "SOCIAL CHANNELS" : "சமூக வலைத்தளங்கள்"}</span>
        <span className="footer-social-cluster__count">0{SOCIAL_CHANNELS.length}</span>
      </div>

      <PinCluster
        pins={pins}
        value={selectedId}
        onChange={(id) => setSelectedId(id as SocialChannelId)}
        defaultOpen
        radius={70}
        pinSize={38}
        rotation={0}
        stagger={0.328}
        bounce={0.22}
        surfaceColor="#060708"
        inkColor="#ece6da"
        showLines
        showDetails
        ariaLabel={language === "en" ? "KORKAI social links" : "கொற்கை சமூக இணைப்புகள்"}
        className="korkai-pin-cluster"
      >
        <CoastalTrichyMap />
      </PinCluster>

      <a
        href={active.href}
        target="_blank"
        rel="noreferrer"
        className="footer-social-cluster__cta"
        data-testid="active-social-link"
      >
        <span className="footer-social-cluster__dot" aria-hidden="true" />
        <span lang={language}>
          {language === "en" ? `OPEN ${active.label.toUpperCase()}` : `${active.tamilLabel} திறக்கவும்`}
        </span>
        <ArrowUpRight size={14} aria-hidden="true" />
      </a>
    </div>
  );
}
