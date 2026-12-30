import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanTag, matchExistingTag, prepareTags } from "../tags";

test("a suggestion only matches a vault tag that is the same word", () => {
  assert.equal(matchExistingTag("ai", ["email", "AI-tools"]), "ai");
  assert.equal(matchExistingTag("js", ["json"]), "js");
  assert.equal(matchExistingTag("ml", ["html"]), "ml");
});

test("case and separators don't stop a match", () => {
  assert.equal(matchExistingTag("machine-learning", ["Machine_Learning"]), "Machine_Learning");
  assert.equal(matchExistingTag("Project Alpha", ["project-alpha"]), "project-alpha");
  assert.equal(matchExistingTag("research", ["Research"]), "Research");
});

test("cleanTag turns AI output into tags Obsidian accepts", () => {
  assert.equal(cleanTag("#machine learning"), "machine-learning");
  assert.equal(cleanTag("  c++ tips! "), "c-tips");
  assert.equal(cleanTag("area/health"), "area/health");
  assert.equal(cleanTag("café_notes"), "café_notes");
  assert.equal(cleanTag("2026"), "");
  assert.equal(cleanTag("!!!"), "");
  assert.equal(cleanTag("/-trailing-/"), "trailing");
});

test("prepareTags cleans, matches, removes duplicates and keeps at most the limit", () => {
  const existing = ["Machine_Learning", "email"];
  assert.deepEqual(
    prepareTags(["machine learning", "Machine-Learning", "ai", "", 2026, "notes", "extra"], existing, 3),
    ["Machine_Learning", "ai", "notes"]
  );
});
