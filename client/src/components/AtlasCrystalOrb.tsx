import type { CSSProperties } from "react";
import CrystalizedBall from "@/components/CrystalizedBall";
import { getAtlasCrystalSpec } from "@/lib/atlasCrystalConfig";
import { ATLAS_ORB_STATES, type AtlasOrbStateId } from "@/lib/atlasSchema";

interface AtlasCrystalOrbProps {
  stateId: AtlasOrbStateId;
  onSelectState?: (stateId: AtlasOrbStateId) => void;
  showStateSwitcher?: boolean;
  variant?: "showcase" | "dossier";
  className?: string;
}

export default function AtlasCrystalOrb({
  stateId,
  onSelectState,
  showStateSwitcher = false,
  variant = "dossier",
  className = "",
}: AtlasCrystalOrbProps) {
  const spec = getAtlasCrystalSpec(stateId);
  const stateMeta = ATLAS_ORB_STATES.find((item) => item.id === stateId) ?? ATLAS_ORB_STATES[0];

  return (
    <div
      className={`atlas-crystal-stage atlas-crystal-stage--${variant} ${className}`.trim()}
      style={
        {
          "--atlas-orb-accent": stateMeta.hex,
          "--atlas-orb-soft": stateMeta.softHex,
          "--atlas-ring-spin": stateMeta.ringSpinSec > 0 ? `${stateMeta.ringSpinSec}s` : "0s",
        } as CSSProperties
      }
      data-testid={`atlas-crystal-orb-${variant}`}
      data-atlas-state={stateMeta.id}
    >
      {/* Subtle OKLCH radial chamber lighting + dual Saturn orbital rings */}
      <div className="atlas-crystal-stage__backdrop" aria-hidden="true" />
      <div
        className={`atlas-crystal-stage__ring atlas-crystal-stage__ring--outer${
          stateMeta.ringSpinSec > 0 ? " is-spinning" : ""
        }`}
        aria-hidden="true"
      />
      <div
        className={`atlas-crystal-stage__ring atlas-crystal-stage__ring--inner${
          stateMeta.ringSpinSec > 0 ? " is-spinning" : ""
        }`}
        aria-hidden="true"
      />

      {/* Interactive WebGL2 CrystalizedBall tuned to ATLAS OKLCH state tokens */}
      <div className="atlas-crystal-stage__canvas">
        <CrystalizedBall
          preset={spec.preset}
          color={spec.color}
          theme="dark"
          size={variant === "dossier" ? spec.size * 0.9 : spec.size * 0.96}
          strands={spec.strands}
          crackle={spec.crackle}
          flares={spec.flares}
          glow={spec.glow}
          sparks={spec.sparks}
          particleCount={spec.particleCount}
          fill={spec.fill}
          motion={spec.motion}
          particleShape={spec.particleShape}
          depth={spec.depth}
          sway={spec.sway}
          twinkle={spec.twinkle}
          haze={spec.haze}
          speed={spec.speed}
          dustSpeed={spec.dustSpeed}
          interactive
          hoverStrength={spec.hoverStrength}
          intro
        />
      </div>

      {/* Subtle ATLAS OKLCH state telemetry readout (non-blocking pointer-events) */}
      <div className="atlas-crystal-stage__hud">
        <div className="atlas-crystal-stage__telemetry" aria-live="polite">
          <span className="atlas-crystal-stage__dot" aria-hidden="true" />
          <span className="atlas-crystal-stage__state-label">
            ATLAS ORB · {stateMeta.label.toUpperCase()}
          </span>
          <code className="atlas-crystal-stage__oklch">{stateMeta.oklch}</code>
        </div>

        {showStateSwitcher && onSelectState && (
          <div
            className="atlas-crystal-stage__tabs"
            role="tablist"
            aria-label="Switch ATLAS Crystal Orb runtime state"
            data-testid="atlas-dossier-orb-tabs"
          >
            {ATLAS_ORB_STATES.map((item) => {
              const isSelected = item.id === stateMeta.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`atlas-crystal-stage__tab${isSelected ? " is-active" : ""}`}
                  style={{ "--tab-accent": item.hex } as CSSProperties}
                  onClick={() => onSelectState(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
