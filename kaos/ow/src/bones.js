/** Correspondance de noms d'os entre rigs (CSAF Rigify, Vinrax, Mixamo). */
/** Normalise un nom d'os (Rigify DEF-*, Vinrax, Mixamo) vers une clé commune. */
export function boneCanon(name) {
  const s = String(name).toLowerCase().replace(/^def-/, "").replace(/[\s\-]/g, "_");
  const aliases = {
    hip: "hips", hips: "hips", pelvis: "hips",
    "spine.001": "spine", "spine.01": "spine", spine1: "spine", spine: "spine",
    "spine.002": "chest", "spine.02": "chest", spine2: "chest", chest: "chest",
    "spine.003": "chest", "spine.03": "chest", spine3: "chest", upperchest: "chest",
    neck: "neck", head: "head",
    "shoulder.l": "shoulderl", leftshoulder: "shoulderl", shoulder_left: "shoulderl", shoulderl: "shoulderl",
    "upper_arm.l": "upperarml", leftarm: "upperarml", upper_arm_left: "upperarml", upper_arml: "upperarml",
    "forearm.l": "forearml", leftelbow: "forearml", forearm_left: "forearml", forearml: "forearml", leftlowerarm: "forearml",
    "hand.l": "handl", lefthand: "handl", hand_left: "handl", handl: "handl",
    "thigh.l": "thighl", leftleg: "thighl", thigh_left: "thighl", thighl: "thighl", leftupperleg: "thighl",
    "shin.l": "shinl", leftknee: "shinl", shinl: "shinl", leftlowerleg: "shinl",
    "foot.l": "footl", leftfoot: "footl", foot_left: "footl", footl: "footl",
    "toe.l": "toel", lefttoe: "toel", toel: "toel",
    "shoulder.r": "shoulderr", rightshoulder: "shoulderr", shoulder_right: "shoulderr", shoulderr: "shoulderr",
    "upper_arm.r": "upperarmr", rightarm: "upperarmr", upper_arm_right: "upperarmr", upper_armr: "upperarmr",
    "forearm.r": "forearmr", rightelbow: "forearmr", forearm_right: "forearmr", forearmr: "forearmr", rightlowerarm: "forearmr",
    "hand.r": "handr", righthand: "handr", hand_right: "handr", handr: "handr",
    "thigh.r": "thighr", rightleg: "thighr", thigh_right: "thighr", thighr: "thighr", rightupperleg: "thighr",
    "shin.r": "shinr", rightknee: "shinr", shinr: "shinr", rightlowerleg: "shinr",
    "foot.r": "footr", rightfoot: "footr", foot_right: "footr", footr: "footr",
    "toe.r": "toer", righttoe: "toer", toer: "toer",
  };
  return aliases[s] || null;
}

/** names : os cible → os source. */
export function boneNames(targetBones, sourceBones) {
  const src = {};
  for (const b of sourceBones) { const c = boneCanon(b.name); if (c && !src[c]) src[c] = b.name; }
  const names = {}; let hits = 0;
  for (const b of targetBones) { const c = boneCanon(b.name); if (c && src[c]) { names[b.name] = src[c]; hits++; } }
  return { names, hits };
}

