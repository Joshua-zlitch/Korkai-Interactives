export default function KorkaiVesselEmblem({ ready }: { ready: boolean }) {
  return (
    <div className={`intro-vessel${ready ? " is-ready" : ""}`} aria-hidden="true">
      <div className="intro-vessel__aura" />

      {/* Back orbital rings & orbiting telemetry sparks */}
      <svg className="intro-vessel__svg" viewBox="0 0 340 270" fill="none">
        <defs>
          {/* Warm volumetric amber bloom */}
          <radialGradient id="kvAura" cx="50%" cy="48%" r="48%">
            <stop offset="0%" stopColor="#FFB703" stopOpacity="0.34" />
            <stop offset="45%" stopColor="#E76F51" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#08131E" stopOpacity="0" />
          </radialGradient>

          {/* Burnished metallic gold */}
          <linearGradient id="kvGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF2B2" />
            <stop offset="35%" stopColor="#FFB703" />
            <stop offset="72%" stopColor="#E07A28" />
            <stop offset="100%" stopColor="#8C3E14" />
          </linearGradient>

          {/* Bright gold highlight trim */}
          <linearGradient id="kvGoldRim" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFE89E" />
            <stop offset="50%" stopColor="#FFC83D" />
            <stop offset="100%" stopColor="#E8842C" />
          </linearGradient>

          {/* Main sail: translucent backlit terracotta-orange to sunlit amber */}
          <linearGradient id="kvSailMain" x1="15%" y1="5%" x2="90%" y2="95%">
            <stop offset="0%" stopColor="#FFD166" />
            <stop offset="28%" stopColor="#F4843F" />
            <stop offset="68%" stopColor="#D94E28" />
            <stop offset="100%" stopColor="#7C1E14" />
          </linearGradient>

          {/* Fore sail: warm crimson-gold depth */}
          <linearGradient id="kvSailFore" x1="0%" y1="15%" x2="100%" y2="85%">
            <stop offset="0%" stopColor="#FFBC42" />
            <stop offset="40%" stopColor="#E76F51" />
            <stop offset="100%" stopColor="#8F281A" />
          </linearGradient>

          {/* Back secondary sail */}
          <linearGradient id="kvSailBack" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D96B2B" />
            <stop offset="100%" stopColor="#5D1A14" />
          </linearGradient>

          {/* Upper terracotta hull */}
          <linearGradient id="kvHullRed" x1="0%" y1="0%" x2="100%" y2="65%">
            <stop offset="0%" stopColor="#F27D42" />
            <stop offset="48%" stopColor="#C84326" />
            <stop offset="100%" stopColor="#6D1E17" />
          </linearGradient>

          {/* Lower oceanic teal hull */}
          <linearGradient id="kvHullTeal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2A8C91" />
            <stop offset="52%" stopColor="#124E59" />
            <stop offset="100%" stopColor="#08242E" />
          </linearGradient>

          {/* Wave crest turquoise-gold */}
          <linearGradient id="kvWaveTeal" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#124E59" stopOpacity="0.1" />
            <stop offset="30%" stopColor="#35A7A9" stopOpacity="0.95" />
            <stop offset="65%" stopColor="#FFB703" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#124E59" stopOpacity="0.1" />
          </linearGradient>

          <linearGradient id="kvWaveGold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E76F51" stopOpacity="0" />
            <stop offset="35%" stopColor="#FFB703" stopOpacity="0.92" />
            <stop offset="72%" stopColor="#48B8B0" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#124E59" stopOpacity="0" />
          </linearGradient>

          {/* Animated traveling glint across sails */}
          <linearGradient id="kvSheen" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFF7D6" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFF7D6" stopOpacity="0" />
          </linearGradient>

          <clipPath id="kvMainSailClip">
            <path d="M167 44 C194 74 218 112 224 148 C201 151 180 153 167 154 Z" />
          </clipPath>

          <filter id="kvGlowSoft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Central atmospheric aura */}
        <ellipse cx="170" cy="138" rx="132" ry="96" fill="url(#kvAura)" />

        {/* Back halves of dual 3D-tilted astrolabe orbits */}
        <g className="intro-vessel__orbits-back">
          <path
            d="M36 146 A134 46 0 0 1 304 146"
            stroke="rgba(255, 183, 3, 0.36)"
            strokeWidth="1.2"
          />
          <path
            d="M54 146 A116 38 0 0 1 286 146"
            stroke="rgba(255, 206, 84, 0.28)"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
          <path
            d="M68 152 A102 31 0 0 1 272 152"
            stroke="rgba(231, 111, 81, 0.25)"
            strokeWidth="1"
          />
        </g>

        {/* Animated Maritime Vessel Group (gentle ocean heave + pitch) */}
        <g className="intro-vessel__ship">
          {/* Rear stays & fine golden rigging */}
          <g stroke="url(#kvGoldRim)" strokeOpacity="0.65" strokeWidth="1.1">
            <line x1="164" y1="36" x2="108" y2="152" />
            <line x1="165" y1="42" x2="236" y2="148" />
            <line x1="164" y1="74" x2="220" y2="149" />
            <line x1="164" y1="86" x2="118" y2="153" />
          </g>

          {/* Secondary Aft / Inner Sail (layered depth) */}
          <g className="intro-vessel__sail-back">
            <path
              d="M161 52 C143 84 126 116 116 148 C134 150 150 151 161 151 Z"
              fill="url(#kvSailBack)"
              stroke="url(#kvGold)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </g>

          {/* Left Forward Billowing Sail */}
          <g className="intro-vessel__sail-fore">
            <path
              d="M159 64 C135 90 116 118 113 147 C131 150 147 151 159 151 Z"
              fill="url(#kvSailFore)"
              stroke="url(#kvGoldRim)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Sail rib crease */}
            <path
              d="M157 86 C141 106 128 125 123 146"
              stroke="rgba(255, 241, 193, 0.45)"
              strokeWidth="1.2"
              fill="none"
            />
          </g>

          {/* Right Primary Lateen Billowing Sail */}
          <g className="intro-vessel__sail-main">
            <path
              d="M167 44 C194 74 218 112 224 148 C201 151 180 153 167 154 Z"
              fill="url(#kvSailMain)"
              stroke="url(#kvGold)"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Inner curved golden sail battens */}
            <path
              d="M170 76 C188 94 202 117 208 148"
              stroke="rgba(255, 232, 158, 0.55)"
              strokeWidth="1.3"
              fill="none"
            />
            <path
              d="M169 102 C182 116 191 131 195 149"
              stroke="rgba(255, 232, 158, 0.35)"
              strokeWidth="1.1"
              fill="none"
            />
            {/* Animated golden light sweep across the main sail */}
            <g clipPath="url(#kvMainSailClip)">
              <rect
                className="intro-vessel__sheen"
                x="120"
                y="36"
                width="36"
                height="130"
                transform="skewX(-18)"
                fill="url(#kvSheen)"
              />
            </g>
          </g>

          {/* Tall Central Mast & Glowing Spear Finial */}
          <g>
            <path
              d="M162.5 34 L165.5 34 L167.2 158 L160.8 158 Z"
              fill="url(#kvGold)"
            />
            <polygon
              points="164,22 168.5,33 164,39 159.5,33"
              fill="#FFF2B2"
              stroke="#FFB703"
              strokeWidth="1"
              filter="url(#kvGlowSoft)"
            />
            {/* Cross yard spar */}
            <path
              d="M138 147 Q170 153 216 146"
              stroke="url(#kvGoldRim)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </g>

          {/* Sculpted 3D Sangam Hull (Golden Prow + Terracotta Upper + Teal Lower) */}
          <g>
            {/* Deck interior shadow */}
            <path
              d="M99 149 Q168 164 246 134 L232 156 Q168 175 109 162 Z"
              fill="#4A1714"
            />
            {/* Upper curved crimson-terracotta hull strake */}
            <path
              d="M96 146 C122 161 182 163 248 131 C242 152 224 171 200 180 C166 188 128 184 106 168 C100 162 97 154 96 146 Z"
              fill="url(#kvHullRed)"
              stroke="url(#kvGold)"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Deep ocean-teal lower hull paneling */}
            <path
              d="M107 167 C134 179 182 178 228 157 C219 172 203 183 182 187 C153 192 124 185 107 167 Z"
              fill="url(#kvHullTeal)"
              stroke="#3BB3B3"
              strokeOpacity="0.65"
              strokeWidth="1.4"
            />
            {/* Golden sweeping gunwale accent ribbon */}
            <path
              d="M95 145 C124 162 184 164 250 130 C253 128 256 125 258 122 C250 136 238 145 224 152 C180 171 128 170 100 154 Z"
              fill="url(#kvGoldRim)"
            />
            {/* Sculpted metallic prow highlight curl */}
            <path
              d="M236 140 C246 134 252 128 258 122"
              stroke="#FFF6CC"
              strokeWidth="2.2"
              strokeLinecap="round"
              filter="url(#kvGlowSoft)"
            />
            {/* Decorative golden keel stripe */}
            <path
              d="M112 169 C144 181 186 179 224 160"
              stroke="url(#kvGoldRim)"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        </g>

        {/* Flowing Animated Ocean Waves Cradling the Hull */}
        <g className="intro-vessel__waves">
          <path
            className="intro-vessel__wave-a"
            d="M84 185 C112 175 138 197 172 192 C204 187 226 174 256 184 C236 196 206 206 168 205 C132 204 104 198 84 185 Z"
            fill="url(#kvWaveTeal)"
          />
          <path
            className="intro-vessel__wave-b"
            d="M102 196 C132 189 156 208 190 202 C214 198 232 188 248 192"
            stroke="url(#kvWaveGold)"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            className="intro-vessel__wave-a"
            d="M118 208 C148 203 174 216 212 207"
            stroke="rgba(72, 184, 176, 0.72)"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* Front halves of dual astrolabe orbits (wrapping IN FRONT of hull & waves) */}
        <g className="intro-vessel__orbits-front">
          <path
            d="M36 146 A134 46 0 0 0 304 146"
            stroke="rgba(255, 183, 3, 0.48)"
            strokeWidth="1.25"
          />
          <path
            d="M54 146 A116 38 0 0 0 286 146"
            stroke="rgba(255, 206, 84, 0.34)"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
          <path
            d="M68 152 A102 31 0 0 0 272 152"
            stroke="rgba(231, 111, 81, 0.34)"
            strokeWidth="1.05"
          />
        </g>

        {/* Animated Orbiting Golden & Coral Beacon Nodes */}
        <g filter="url(#kvGlowSoft)">
          <circle r="3.4" fill="#FFE699">
            <animateMotion
              dur="6.5s"
              repeatCount="indefinite"
              path="M36,146 A134,46 0 1,1 304,146 A134,46 0 1,1 36,146"
            />
          </circle>
          <circle r="2.6" fill="#E76F51">
            <animateMotion
              dur="9.2s"
              repeatCount="indefinite"
              path="M272,152 A102,31 0 1,0 68,152 A102,31 0 1,0 272,152"
            />
          </circle>
        </g>
      </svg>

      {/* Glowing maritime calibration crosshairs matching reference positions */}
      <span className="intro-loader__crosshair intro-loader__crosshair--top">+</span>
      <span className="intro-loader__crosshair intro-loader__crosshair--bottom">+</span>
      <span className="intro-loader__crosshair intro-loader__crosshair--far">+</span>
    </div>
  );
}
