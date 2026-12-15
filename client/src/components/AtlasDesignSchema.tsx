import { useState, type CSSProperties } from "react";
import {
  ATLAS_ORB_ASSET,
  ATLAS_ORB_STATES,
  ATLAS_PIPELINE_STAGES,
  ATLAS_SURFACE_TOKENS,
  ATLAS_TYPOGRAPHY,
  ATLAS_UX_CONTRACTS,
  type AtlasOrbStateId,
} from "@/lib/atlasSchema";
import type { ShowcaseLanguage } from "@/lib/projectShowcase";

export function AtlasOrbStatesStrip({
  language,
  selectedId: controlledId,
  onSelectState,
}: {
  language: ShowcaseLanguage;
  selectedId?: AtlasOrbStateId;
  onSelectState?: (stateId: AtlasOrbStateId) => void;
}) {
  const [internalId, setInternalId] = useState<AtlasOrbStateId>("idle");
  const selectedId = controlledId ?? internalId;
  const setSelectedId = onSelectState ?? setInternalId;
  const active = ATLAS_ORB_STATES.find((s) => s.id === selectedId) ?? ATLAS_ORB_STATES[0];

  return (
    <div
      className="dossier-atlas-orb"
      aria-label="ATLAS 5-State Orb Visualizer"
      data-testid="atlas-orb-strip"
    >
      <div className="dossier-atlas-orb__head">
        <span>{language === "en" ? "ATLAS ORB · 5 RUNTIME STATES" : "ATLAS ORB · 5 இயக்க நிலைகள்"}</span>
        <span style={{ color: active.softHex }}>
          {active.label.toUpperCase()} · {active.breatheCycle}
        </span>
      </div>

      <div className="dossier-atlas-orb__body">
        <div
          className="dossier-atlas-orb__stage"
          style={{
            borderColor: `${active.hex}66`,
            boxShadow: `inset 0 0 24px ${active.hex}33, 0 0 22px ${active.hex}2b`,
          }}
        >
          <img
            src={ATLAS_ORB_ASSET}
            alt={`ATLAS Orb in ${active.label} state`}
            width={54}
            height={54}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="dossier-atlas-orb__img"
          />
        </div>

        <div className="dossier-atlas-orb__info">
          <div className="dossier-atlas-orb__tabs" role="tablist" aria-label="Select ATLAS Orb state">
            {ATLAS_ORB_STATES.map((state) => {
              const isSelected = state.id === active.id;
              return (
                <button
                  key={state.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`dossier-atlas-tab${isSelected ? " is-active" : ""}`}
                  style={{ "--tab-accent": state.hex } as CSSProperties}
                  onClick={() => setSelectedId(state.id)}
                >
                  {state.label}
                </button>
              );
            })}
          </div>
          <div className="dossier-atlas-orb__meta">
            <code style={{ color: active.softHex }}>{active.oklch}</code>
            <span>{active.meaning}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AtlasSchemaSummaryCard({ language }: { language: ShowcaseLanguage }) {
  return (
    <div
      className="dossier-atlas-schema"
      aria-label="ATLAS OKLCH Design Schema"
      data-testid="atlas-schema-summary"
    >
      <div className="dossier-schema-card__row">
        <span className="dossier-schema-card__label">
          {language === "en" ? "DESIGN SCHEMA · OKLCH PALETTE" : "வடிவமைப்பு · OKLCH வண்ண அமைப்பு"}
        </span>
        <div className="dossier-schema-card__swatches">
          {ATLAS_SURFACE_TOKENS.slice(0, 6).map((token) => (
            <span className="dossier-schema-swatch" key={token.id} title={`${token.name} — ${token.oklch}`}>
              <i style={{ backgroundColor: token.hex }} aria-hidden="true" />
              <code>{token.hex}</code>
            </span>
          ))}
        </div>
      </div>

      <div className="dossier-atlas-ux-row">
        <span>Sora · Manrope · 18px glass radius</span>
        <span aria-hidden="true">·</span>
        <span>UX-01 → UX-04 Locked Contracts</span>
      </div>
    </div>
  );
}

export function AtlasFullDesignSchema({
  selectedId: controlledId,
  onSelectState,
}: {
  selectedId?: AtlasOrbStateId;
  onSelectState?: (stateId: AtlasOrbStateId) => void;
} = {}) {
  const [internalId, setInternalId] = useState<AtlasOrbStateId>("thinking");
  const selectedId = controlledId ?? internalId;
  const setSelectedId = onSelectState ?? setInternalId;
  const active = ATLAS_ORB_STATES.find((s) => s.id === selectedId) ?? ATLAS_ORB_STATES[0];

  return (
    <section
      className="atlas-schema-section"
      aria-labelledby="atlas-schema-heading"
      data-testid="atlas-design-schema"
    >
      <div className="project-detail__section-head">
        <span className="project-detail__eyebrow">DESIGN SCHEMA / ATLAS OKLCH GLASS SYSTEM</span>
        <h2 id="atlas-schema-heading">VISUAL ARCHITECTURE FROM ATLAS-REMAKE</h2>
      </div>

      <div className="tartarus-schema-top-grid">
        <div className="atlas-schema-panel">
          <span className="atlas-schema-panel__eyebrow">OKLCH CORE &amp; SEMANTIC PALETTE</span>
          <div className="tartarus-token-grid">
            {ATLAS_SURFACE_TOKENS.map((token) => (
              <div className="tartarus-token-item" key={token.id}>
                <span
                  className="tartarus-token-item__swatch"
                  style={{ backgroundColor: token.hex }}
                  aria-hidden="true"
                />
                <div className="tartarus-token-item__info">
                  <strong>{token.name}</strong>
                  <code style={{ color: "#8EB8FF" }}>{token.oklch}</code>
                  <span>{token.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="atlas-schema-panel">
          <span className="atlas-schema-panel__eyebrow">TYPOGRAPHY, GLASS &amp; MOTION</span>
          <div className="tartarus-type-list">
            {ATLAS_TYPOGRAPHY.map((spec) => (
              <div className="tartarus-type-row" key={spec.role}>
                <span className="tartarus-type-row__role">{spec.role}</span>
                <strong className="tartarus-type-row__family">{spec.family}</strong>
                <span className="tartarus-type-row__meta">
                  {spec.spec} · {spec.usage}
                </span>
              </div>
            ))}
          </div>
          <div className="tartarus-arena-specs">
            <span>React UI → IPC → Runtime → Module</span>
            <span aria-hidden="true">·</span>
            <span>orb.png Preserved</span>
            <span aria-hidden="true">·</span>
            <span>No Fake Progress</span>
          </div>
        </div>
      </div>

      <div className="atlas-schema-panel">
        <div className="tartarus-terminal-head">
          <span className="atlas-schema-panel__eyebrow">
            ATLAS ORB · 5 LIVE RUNTIME STATES (PUBLIC/ORB.PNG)
          </span>
          <div className="dossier-atlas-orb__tabs" role="tablist" aria-label="Preview ATLAS Orb state">
            {ATLAS_ORB_STATES.map((state) => {
              const isSelected = state.id === active.id;
              return (
                <button
                  key={state.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`dossier-atlas-tab${isSelected ? " is-active" : ""}`}
                  style={{ "--tab-accent": state.hex } as CSSProperties}
                  onClick={() => setSelectedId(state.id)}
                >
                  {state.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="atlas-orb-showcase">
          <div
            className="atlas-orb-showcase__preview"
            style={{
              borderColor: `${active.hex}66`,
              boxShadow: `inset 0 0 42px ${active.hex}30, 0 0 38px ${active.hex}24`,
            }}
          >
            <img
              src={ATLAS_ORB_ASSET}
              alt={`ATLAS Orb (${active.label})`}
              width={116}
              height={116}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="atlas-orb-showcase__img"
            />
          </div>

          <div className="atlas-orb-showcase__details">
            <div className="atlas-orb-showcase__top">
              <h3>{active.label} State</h3>
              <code style={{ color: active.softHex }}>{active.oklch}</code>
            </div>
            <p>{active.meaning}</p>
            <div className="atlas-orb-showcase__metrics">
              <span>Breathe: {active.breatheCycle}</span>
              <span aria-hidden="true">·</span>
              <span>
                Ring Spin: {active.ringSpinSec > 0 ? `${active.ringSpinSec}s` : "Static"}
              </span>
              {active.channels.map((ch) => (
                <span key={ch}>
                  <i aria-hidden="true">· </i>
                  {ch}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="tartarus-schema-bottom-grid">
        <div className="atlas-schema-panel">
          <span className="atlas-schema-panel__eyebrow">UX-03 · 7-STAGE AI RUNTIME PIPELINE</span>
          <ol className="atlas-pipeline-list">
            {ATLAS_PIPELINE_STAGES.map((stage, idx) => (
              <li key={stage} className="atlas-pipeline-step">
                <code>0{idx + 1}</code>
                <span>{stage}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="atlas-schema-panel">
          <span className="atlas-schema-panel__eyebrow">LOCKED UX MODULE CONTRACTS</span>
          <div className="atlas-contracts-list">
            {ATLAS_UX_CONTRACTS.map((contract) => (
              <div className="atlas-contract-row" key={contract.code}>
                <code>{contract.code}</code>
                <div>
                  <strong>{contract.title}</strong>
                  <span>{contract.responsibility}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
