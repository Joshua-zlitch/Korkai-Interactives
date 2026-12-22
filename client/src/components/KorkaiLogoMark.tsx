import { useId } from "react";

interface KorkaiLogoMarkProps {
  className?: string;
}

export default function KorkaiLogoMark({ className = "brand-mark" }: KorkaiLogoMarkProps) {
  const uid = useId().replace(/:/g, "");
  const glowId = `klGlow-${uid}`;
  const mainSailId = `klMainSail-${uid}`;
  const foreSailId = `klForeSail-${uid}`;
  const hullId = `klHull-${uid}`;
  const goldId = `klGold-${uid}`;

  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor="#E2BA80" stopOpacity="0.32" />
          <stop offset="65%" stopColor="#E06D44" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#020303" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={mainSailId} x1="20%" y1="10%" x2="88%" y2="92%">
          <stop offset="0%" stopColor="#ECE6DA" />
          <stop offset="44%" stopColor="#E2BA80" />
          <stop offset="100%" stopColor="#8F4A2B" />
        </linearGradient>
        <linearGradient id={foreSailId} x1="0%" y1="15%" x2="100%" y2="90%">
          <stop offset="0%" stopColor="#E2BA80" />
          <stop offset="100%" stopColor="#9B3D24" />
        </linearGradient>
        <linearGradient id={hullId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34261E" />
          <stop offset="100%" stopColor="#0E0B0A" />
        </linearGradient>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F4EBD7" />
          <stop offset="50%" stopColor="#E2BA80" />
          <stop offset="100%" stopColor="#A66A36" />
        </linearGradient>
      </defs>

      {/* Outer astrolabe halo ring */}
      <circle cx="32" cy="32" r="29" fill={`url(#${glowId})`} />
      <circle cx="32" cy="32" r="26.5" stroke="#E2BA80" strokeOpacity="0.42" strokeWidth="1.2" />
      <circle
        cx="32"
        cy="32"
        r="22"
        stroke="#ECE6DA"
        strokeOpacity="0.22"
        strokeWidth="0.9"
        strokeDasharray="2.5 3.5"
      />

      {/* Forward billowing sail */}
      <path
        d="M30.5 14.5 C23.5 23.2 18.2 31.8 17.4 40.2 C22.4 41.2 26.8 41.4 30.5 41.4 Z"
        fill={`url(#${foreSailId})`}
        stroke="#E2BA80"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />

      {/* Primary lateen sail */}
      <path
        d="M33.2 10.2 C41.6 19.6 48.2 30.6 49.6 40.6 C43.2 41.6 37.2 42 33.2 42.2 Z"
        fill={`url(#${mainSailId})`}
        stroke={`url(#${goldId})`}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Central mast & spear finial */}
      <rect x="31.1" y="8.5" width="1.8" height="34.5" rx="0.9" fill={`url(#${goldId})`} />
      <polygon points="32,5 34.4,8.6 32,11 29.6,8.6" fill="#ECE6DA" />

      {/* Sculpted Sangam hull */}
      <path
        d="M12.5 41.2 C21.5 45.4 39.5 45.8 53.2 37.6 C50.8 44.2 44.6 48.8 36.2 49.8 C26.4 51 17.2 47.6 12.5 41.2 Z"
        fill={`url(#${hullId})`}
        stroke={`url(#${goldId})`}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M13 41.2 C22 45.2 39.2 45.6 53 37.6"
        stroke="#ECE6DA"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Ocean wave wakes */}
      <path
        d="M14.5 53.2 C22.2 50.8 29.5 55.6 37.8 53.6 C43.8 52.2 48.4 50.8 52 52.2"
        stroke="#E06D44"
        strokeOpacity="0.9"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M19.5 57.2 C26.2 55.5 32.8 58.6 44.5 56.4"
        stroke="#E2BA80"
        strokeOpacity="0.76"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}
