import { useState } from "react";
import {
  TARTARUS_ARENA_SPECS,
  TARTARUS_PANTHEON_ROSTER,
  TARTARUS_STATE_RINGS,
  TARTARUS_SURFACE_TOKENS,
  TARTARUS_TERMINAL_THEMES,
  TARTARUS_TYPOGRAPHY,
  type TartarusTerminalTheme,
} from "@/lib/tartarusSchema";
import type { ShowcaseLanguage } from "@/lib/projectShowcase";

export function TartarusPantheonStrip({ language }: { language: ShowcaseLanguage }) {
  const [selectedId, setSelectedId] = useState<string>(TARTARUS_PANTHEON_ROSTER[0].id);
  const selected =
    TARTARUS_PANTHEON_ROSTER.find((god) => god.id === selectedId) ?? TARTARUS_PANTHEON_ROSTER[0];

  return (
    <div
      className="dossier-pantheon"
      aria-label="Project Tartarus 7-God Pantheon Roster"
      data-testid="tartarus-pantheon-strip"
    >
      <div className="dossier-pantheon__head">
        <span>{language === "en" ? "PANTHEON ROSTER · 7 AGENTS" : "பாந்தியன் குழு · 7 முகவர்கள்"}</span>
        <span className="dossier-pantheon__active-meta" style={{ color: selected.color }}>
          {selected.name} · {selected.color}
        </span>
      </div>
      <div className="dossier-pantheon__grid" role="tablist" aria-label="Select Pantheon agent">
        {TARTARUS_PANTHEON_ROSTER.map((god) => {
          const isSelected = god.id === selected.id;
          return (
            <button
              key={god.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-label={`${god.name} — ${god.role}`}
              className={`dossier-pantheon__slot${isSelected ? " is-selected" : ""}`}
              style={{
                borderColor: isSelected ? god.color : undefined,
              }}
              onClick={() => setSelectedId(god.id)}
            >
              <img
                src={god.sprite}
                alt={`${god.name} 48px pixel sprite`}
                width={32}
                height={32}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="tartarus-pixel-sprite"
              />
              <span className="dossier-pantheon__name">{god.name}</span>
              <i
                className="dossier-pantheon__bar"
                style={{ backgroundColor: god.color }}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
      <div className="dossier-pantheon__caption">
        <strong style={{ color: selected.color }}>
          {selected.name} — {language === "en" ? selected.role : selected.tamilRole}
        </strong>
        <span>{selected.task}</span>
      </div>
    </div>
  );
}

export function TartarusSchemaSummaryCard({ language }: { language: ShowcaseLanguage }) {
  const [activeThemeId, setActiveThemeId] = useState<TartarusTerminalTheme["id"]>("classic");
  const activeTheme =
    TARTARUS_TERMINAL_THEMES.find((theme) => theme.id === activeThemeId) ??
    TARTARUS_TERMINAL_THEMES[0];

  return (
    <div
      className="dossier-schema-card"
      aria-label="Project Tartarus UI Design Schema"
      data-testid="tartarus-schema-summary"
    >
      <div className="dossier-schema-card__row">
        <span className="dossier-schema-card__label">
          {language === "en" ? "DESIGN SCHEMA · PALETTE" : "வடிவமைப்பு · வண்ண அமைப்பு"}
        </span>
        <div className="dossier-schema-card__swatches">
          {TARTARUS_SURFACE_TOKENS.map((token) => (
            <span className="dossier-schema-swatch" key={token.id} title={`${token.name} (${token.hex})`}>
              <i style={{ backgroundColor: token.hex }} aria-hidden="true" />
              <code>{token.hex}</code>
            </span>
          ))}
        </div>
      </div>

      <div className="dossier-schema-card__row">
        <span className="dossier-schema-card__label">
          {language === "en" ? "TERMINAL ENGINE · 3 THEMES" : "டெர்மினல் தீம்கள்"}
        </span>
        <div className="dossier-schema-card__tabs" role="tablist" aria-label="Preview Tartarus terminal theme">
          {TARTARUS_TERMINAL_THEMES.map((theme) => {
            const isActive = theme.id === activeTheme.id;
            return (
              <button
                key={theme.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`dossier-schema-tab${isActive ? " is-active" : ""}`}
                onClick={() => setActiveThemeId(theme.id)}
              >
                {theme.name.split(" ")[0]}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="dossier-schema-terminal"
        style={{
          backgroundColor: activeTheme.background,
          borderColor: activeTheme.border,
          color: activeTheme.text,
        }}
      >
        <span style={{ color: activeTheme.accent }} aria-hidden="true">
          &gt;
        </span>
        <code>{activeTheme.sampleLine}</code>
      </div>
    </div>
  );
}

export function TartarusFullDesignSchema() {
  const [activeThemeId, setActiveThemeId] = useState<TartarusTerminalTheme["id"]>("classic");
  const activeTheme =
    TARTARUS_TERMINAL_THEMES.find((theme) => theme.id === activeThemeId) ??
    TARTARUS_TERMINAL_THEMES[0];

  return (
    <section
      className="tartarus-schema-section"
      aria-labelledby="tartarus-schema-heading"
      data-testid="tartarus-design-schema"
    >
      <div className="project-detail__section-head">
        <span className="project-detail__eyebrow">DESIGN SCHEMA / CYBER-OLYMPUS SYSTEM</span>
        <h2 id="tartarus-schema-heading">VISUAL ARCHITECTURE FROM THE REPOSITORY</h2>
      </div>

      <div className="tartarus-schema-top-grid">
        <div className="tartarus-schema-panel">
          <span className="tartarus-schema-panel__eyebrow">SURFACE &amp; ACCENT TOKENS</span>
          <div className="tartarus-token-grid">
            {TARTARUS_SURFACE_TOKENS.map((token) => (
              <div className="tartarus-token-item" key={token.id}>
                <span
                  className="tartarus-token-item__swatch"
                  style={{ backgroundColor: token.hex }}
                  aria-hidden="true"
                />
                <div className="tartarus-token-item__info">
                  <strong>{token.name}</strong>
                  <code>{token.hex}</code>
                  <span>{token.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="tartarus-schema-panel">
          <span className="tartarus-schema-panel__eyebrow">
            TYPOGRAPHY &amp; ARENA GEOMETRY · R{TARTARUS_ARENA_SPECS.arenaRadiusPx}
          </span>
          <div className="tartarus-type-list">
            {TARTARUS_TYPOGRAPHY.map((spec) => (
              <div className="tartarus-type-row" key={spec.role}>
                <span className="tartarus-type-row__role">{spec.role}</span>
                <strong className="tartarus-type-row__family">{spec.family}</strong>
                <span className="tartarus-type-row__meta">
                  {spec.weights} · {spec.usage}
                </span>
              </div>
            ))}
          </div>
          <div className="tartarus-arena-specs">
            <span>ARENA_RADIUS {TARTARUS_ARENA_SPECS.arenaRadiusPx}px</span>
            <span aria-hidden="true">·</span>
            <span>{TARTARUS_ARENA_SPECS.spriteSizePx}px Sprites</span>
            <span aria-hidden="true">·</span>
            <span>{TARTARUS_ARENA_SPECS.skyboxBands}-Band Skybox</span>
            <span aria-hidden="true">·</span>
            <span>{TARTARUS_ARENA_SPECS.protocolVersion} ({TARTARUS_ARENA_SPECS.loopbackHost})</span>
          </div>
        </div>
      </div>

      <div className="tartarus-schema-panel tartarus-schema-panel--full">
        <span className="tartarus-schema-panel__eyebrow">
          7-GOD PANTHEON ROSTER · 48×48 PIXEL SPRITES &amp; HEX TELEMETRY
        </span>
        <div className="tartarus-pantheon-grid">
          {TARTARUS_PANTHEON_ROSTER.map((god) => (
            <article className="tartarus-god-card" key={god.id}>
              <div className="tartarus-god-card__top">
                <div
                  className="tartarus-god-card__sprite-wrap"
                  style={{ borderColor: `${god.color}66` }}
                >
                  <img
                    src={god.sprite}
                    alt={`${god.name} pixel sprite`}
                    width={48}
                    height={48}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="tartarus-pixel-sprite"
                  />
                </div>
                <div className="tartarus-god-card__head">
                  <h3>{god.name}</h3>
                  <span style={{ color: god.color }}>{god.role}</span>
                </div>
              </div>
              <p className="tartarus-god-card__task">{god.task}</p>
              <div className="tartarus-god-card__footer">
                <span className="tartarus-god-card__hex">
                  <i style={{ backgroundColor: god.color }} aria-hidden="true" />
                  <code>{god.color}</code>
                </span>
                <span className="tartarus-god-card__state">{god.state}</span>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="tartarus-schema-bottom-grid">
        <div className="tartarus-schema-panel">
          <span className="tartarus-schema-panel__eyebrow">AGENT STATE PULSE RINGS</span>
          <div className="tartarus-states-list">
            {TARTARUS_STATE_RINGS.map((ring) => (
              <div className="tartarus-state-row" key={ring.state}>
                <span className="tartarus-state-row__sym" style={{ color: ring.hex }}>
                  {ring.symbol}
                </span>
                <strong className="tartarus-state-row__name">{ring.state}</strong>
                <span className="tartarus-state-row__cadence">{ring.cadence}</span>
                <code className="tartarus-state-row__ms">{ring.pulseDurationMs}ms</code>
                <code className="tartarus-state-row__hex" style={{ color: ring.hex }}>
                  {ring.hex}
                </code>
              </div>
            ))}
          </div>
        </div>

        <div className="tartarus-schema-panel">
          <div className="tartarus-terminal-head">
            <span className="tartarus-schema-panel__eyebrow">OUTPUT TERMINAL THEME ENGINE</span>
            <div className="dossier-schema-card__tabs" role="tablist" aria-label="Select output terminal theme">
              {TARTARUS_TERMINAL_THEMES.map((theme) => {
                const isActive = theme.id === activeTheme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`dossier-schema-tab${isActive ? " is-active" : ""}`}
                    onClick={() => setActiveThemeId(theme.id)}
                  >
                    {theme.name.split(" ")[0]}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="tartarus-terminal-preview"
            style={{
              backgroundColor: activeTheme.background,
              borderColor: activeTheme.border,
              color: activeTheme.text,
            }}
          >
            <div className="tartarus-terminal-preview__bar" style={{ borderColor: activeTheme.border }}>
              <span style={{ color: activeTheme.accent }}>{activeTheme.name.toUpperCase()}</span>
              <code>
                BG {activeTheme.background} · BORDER {activeTheme.border}
              </code>
            </div>
            <div className="tartarus-terminal-preview__body">
              <p>
                <span style={{ color: activeTheme.accent }}>&gt; </span>
                {activeTheme.sampleLine}
              </p>
              <p className="tartarus-terminal-preview__sub">
                <span style={{ color: activeTheme.accent }}>&gt; </span>
                WS 127.0.0.1:{TARTARUS_ARENA_SPECS.sidecarPort}/ws · protocol{" "}
                {TARTARUS_ARENA_SPECS.protocolVersion} · autonomousFileMutation: false
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
