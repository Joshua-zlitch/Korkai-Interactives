import assert from "node:assert/strict";
import test from "node:test";
import { SOCIAL_CHANNELS, getSocialChannelById } from "./socialChannels";

test("social channels include Discord, GitHub, Steam, Itch.io, Instagram, and Personal Portfolio without YouTube", () => {
  const ids = SOCIAL_CHANNELS.map((c) => c.id);
  assert.deepEqual(ids, ["discord", "github", "steam", "itchio", "instagram", "portfolio"]);
  assert.equal(new Set(ids).size, SOCIAL_CHANNELS.length);
  assert.equal(
    SOCIAL_CHANNELS.some((c) => c.label.toLowerCase().includes("youtube") || c.href.includes("youtube")),
    false
  );
});

test("every social channel has valid https URL, hex tint, and bilingual labels", () => {
  for (const channel of SOCIAL_CHANNELS) {
    assert.match(channel.href, /^https:\/\//);
    assert.match(channel.color, /^#[0-9a-f]{6}$/i);
    assert.ok(channel.label.trim().length > 0);
    assert.ok(channel.tamilLabel.trim().length > 0);
    assert.ok(channel.detail.trim().length > 0);
    assert.ok(channel.tamilDetail.trim().length > 0);
  }
});

test("getSocialChannelById returns matched channel and falls back safely", () => {
  assert.equal(getSocialChannelById("itchio").label, "Itch.io");
  assert.equal(getSocialChannelById("portfolio").href, "https://cooke-byte-portfolio.vercel.app/");
  assert.equal(getSocialChannelById("missing").id, "discord");
  assert.equal(getSocialChannelById(null).id, "discord");
});
