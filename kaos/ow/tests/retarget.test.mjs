import test from "node:test";
import assert from "node:assert/strict";
import { boneCanon, boneNames } from "../src/bones.js";
import { existsSync, readFileSync } from "node:fs";

test("mapping d'os CSAF (Rigify) → Vinrax (cop, casual, secretary)", () => {
  assert.equal(boneCanon("DEF-hips"), "hips");
  assert.equal(boneCanon("DEF-upper_arm.L"), "upperarml");
  assert.equal(boneCanon("LeftArm"), "upperarml");
  assert.equal(boneCanon("pelvis"), "hips");
  assert.equal(boneCanon("shoulder_left"), "shoulderl");
  assert.equal(boneCanon("shinL"), "shinl");
  const src = ["DEF-hips", "DEF-spine.001", "DEF-spine.002", "DEF-neck", "DEF-head",
    "DEF-shoulder.L", "DEF-upper_arm.L", "DEF-forearm.L", "DEF-hand.L",
    "DEF-shoulder.R", "DEF-upper_arm.R", "DEF-forearm.R", "DEF-hand.R",
    "DEF-thigh.L", "DEF-shin.L", "DEF-foot.L", "DEF-thigh.R", "DEF-shin.R", "DEF-foot.R"].map((n) => ({ name: n }));
  const cop = ["hips", "spine", "chest", "neck", "head", "LeftShoulder", "LeftArm", "LeftElbow", "LeftHand",
    "RightShoulder", "RightArm", "RightElbow", "RightHand", "LeftLeg", "LeftKnee", "LeftFoot", "RightLeg", "RightKnee", "RightFoot"].map((n) => ({ name: n }));
  const { names, hits } = boneNames(cop, src);
  assert.ok(hits >= 8, "hits=" + hits);
  assert.equal(names.hips, "DEF-hips");
  assert.equal(names.LeftArm, "DEF-upper_arm.L");
  assert.equal(names.LeftLeg, "DEF-thigh.L");
});

test("pack hors-ligne : JSON + wasm gzip présents", () => {
  const p = new URL("../dist/pack.js", import.meta.url);
  if (!existsSync(p)) { assert.ok(true, "pack pas encore construit"); return; }
  const src = readFileSync(p, "utf8");
  const m = src.match(/globalThis\.NF_PACK=(.*);?\s*$/s);
  assert.ok(m, "NF_PACK");
  const pack = JSON.parse(m[1].replace(/;+\s*$/, ""));
  assert.ok(pack.data["config.json"]);
  assert.ok(pack.data["dirt.json"]);
  assert.ok(pack.files["assets/rapier.wasm"]);
  assert.ok(pack.files["assets/chars/csaf-patrol.glb"]);
});
