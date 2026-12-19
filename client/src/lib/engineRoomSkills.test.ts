import test from "node:test";
import assert from "node:assert/strict";
import {
  ENGINE_SKILLS,
  getEngineSkillById,
  toRelayAgents,
} from "./engineRoomSkills";

test("ENGINE_SKILLS defines unique ids, valid hex colors, and complete bilingual copy", () => {
  assert.ok(ENGINE_SKILLS.length >= 4, "expected at least 4 core skills");
  const ids = new Set<string>();
  const hexColor = /^#[0-9a-fA-F]{6}$/;

  for (const skill of ENGINE_SKILLS) {
    assert.equal(ids.has(skill.id), false, `duplicate skill id: ${skill.id}`);
    ids.add(skill.id);
    assert.match(skill.color, hexColor, `invalid hex color for ${skill.id}`);
    assert.ok(skill.name.trim().length > 0 && skill.tamilName.trim().length > 0);
    assert.ok(skill.task.trim().length > 0 && skill.tamilTask.trim().length > 0);
    assert.ok(skill.headline.trim().length > 0 && skill.tamilHeadline.trim().length > 0);
    assert.ok(skill.summary.trim().length > 0 && skill.tamilSummary.trim().length > 0);
    assert.ok(skill.blueprints.length === 3, `expected 3 blueprints for ${skill.id}`);
    assert.ok(skill.stack.length >= 3, `expected stack list for ${skill.id}`);
    assert.ok(skill.projects.length >= 1, `expected at least 1 linked project for ${skill.id}`);
    for (const proj of skill.projects) {
      if (proj.external) {
        assert.match(proj.href, /^https:\/\//);
      } else {
        assert.match(proj.href, /^\/projects\//);
      }
    }
  }
});

test("toRelayAgents maps bilingual skill labels and preserves individual accent tints", () => {
  const enAgents = toRelayAgents(ENGINE_SKILLS, "en");
  const taAgents = toRelayAgents(ENGINE_SKILLS, "ta");

  assert.equal(enAgents.length, ENGINE_SKILLS.length);
  assert.equal(taAgents.length, ENGINE_SKILLS.length);
  assert.equal(enAgents[0].id, "games");
  assert.equal(enAgents[0].color, ENGINE_SKILLS[0].color);
  assert.notEqual(enAgents[0].name, taAgents[0].name);
  assert.equal(taAgents[0].name, ENGINE_SKILLS[0].tamilName);
});

test("getEngineSkillById returns matching skill and safely falls back to the first skill", () => {
  assert.equal(getEngineSkillById("shaders").id, "shaders");
  assert.equal(getEngineSkillById("hardware").id, "hardware");
  assert.equal(getEngineSkillById("missing-id").id, ENGINE_SKILLS[0].id);
  assert.equal(getEngineSkillById(null).id, ENGINE_SKILLS[0].id);
});
