import test from "node:test";
import assert from "node:assert/strict";
import * as dna from "./fireflies-dna.js";
import { phaseStep, dotsFor, fills, beatsOf, makeLook, layoutOf, glowLevel, createDna, MB, PLACED, MIN_R, MAX_R } from "./fireflies-dna.js";

// A canvas that draws nothing, so createDna runs in node.
const fakeCanvas = () => { const ctx = new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true }); return { width: 0, height: 0, clientWidth: 56, getContext: () => ctx }; };
globalThis.document ??= { createElement: () => fakeCanvas() };

test("files added 1 s apart blink about 650 ms apart", () => {
  const [a, b] = beatsOf([{ addedAt: 1000 }, { addedAt: 2000 }]);
  const diff = b - a;
  assert.ok(Math.abs(diff - phaseStep(1000)) < 1e-9);
  for (const period of [2400, 2900, 3400]) {
    const ms = diff * period;
    assert.ok(ms > 500 && ms < 780, `${ms} ms at a ${period} ms beat`);
  }
});

test("long gaps are log-squashed and never a full beat", () => {
  const day = phaseStep(86400e3), year = phaseStep(400 * 86400e3);
  assert.ok(day > .5 && day < .7, String(day));
  assert.ok(year <= .8 && year > day);
  assert.equal(phaseStep(0), 0);
  assert.equal(phaseStep(-5), 0);
});

test("addedAt may be an ISO string or ms, and order of input doesn't matter", () => {
  const iso = beatsOf([{ addedAt: "2026-01-01T00:00:01Z" }, { addedAt: "2026-01-01T00:00:00Z" }]);
  assert.equal(iso[1], 0);
  assert.ok(iso[0] > .2);
  const ms = beatsOf([{ addedAt: Date.parse("2026-01-01T00:00:00Z") }, { addedAt: Date.parse("2026-01-01T00:00:01Z") }]);
  assert.ok(Math.abs(ms[1] - iso[0]) < 1e-9);
});

test("one dot per started MB", () => {
  assert.deepEqual([0, 1, MB, MB + 1, null].map(dotsFor), [1, 1, 1, 2, 1]);
  assert.deepEqual(fills(MB), [1]);
  assert.equal(fills(0)[0], 0);
});

test("past 60 dots, extra MB only add glow", () => {
  for (const mb of [61, 500]) {
    const logo = createDna(fakeCanvas(), { name: "Big", files: [{ id: "a/x.bin", name: "a/x.bin", sizeBytes: mb * MB, addedAt: 0, topic: "a" }] });
    const i = logo.info();
    assert.equal(i.placed, PLACED);
    assert.ok(i.glow > 0 && i.glow <= .3);
    assert.equal(i.files[0].dots, mb);
  }
  assert.equal(glowLevel(0), 0);
});

test("dot size is fixed, 2.5 to 6.0, with no way to change it", () => {
  assert.equal(MIN_R, 2.5); assert.equal(MAX_R, 6.0);
  assert.ok(!Object.keys(dna).some((k) => /size|range|radius/i.test(k) && typeof dna[k] === "function"));
  const L = layoutOf([{ slot: 0, fill: 0, topic: "a" }, { slot: 1, fill: 1, topic: "a" }], makeLook("Two"));
  const rs = [...L.pts.values()].map((p) => p.r);
  assert.deepEqual(rs, [MIN_R, MAX_R]);
});

test("files on a visit are already lit; new ones land later", () => {
  const f = (id, t) => ({ id, name: id, sizeBytes: 3 * MB, addedAt: t, topic: "t" });
  const logo = createDna(fakeCanvas(), { name: "Juniper", files: [f("a", 0)] });
  assert.equal(logo.info().placed, 3);
  logo.setFiles([f("a", 0), f("b", 1000)]);
  assert.equal(logo.info().placed, 3, "nothing lands before the next frame");
  logo.draw(performance.now() + 5000, .016, true);
  assert.equal(logo.info().placed, 6);
  logo.setFiles([f("b", 1000)]);
  assert.equal(logo.info().placed, 3, "a removed file goes at once");
});

test("an agent with no files is calm: one still dot, nothing to animate", () => {
  const logo = createDna(fakeCanvas(), { name: "Empty", files: [] });
  assert.equal(logo.draw(performance.now(), .016, false), false);
  assert.equal(logo.info().placed, 0);
});

test("hueStart: old name seeds start at 0, p7: seeds start at a seed-picked slot", () => {
  for (const old of ["Sales coach", "", undefined, "P7:upper is not new"]) assert.equal(dna.hueStart(old), 0);
  const starts = new Set(Array.from({ length: 40 }, (_, i) => dna.hueStart(`p7:agent-${i}`)));
  assert.ok(starts.size > 3, `only ${starts.size} starts`);
  for (const s of starts) assert.ok(Number.isInteger(s) && s >= 0 && s < 7);
  assert.equal(dna.hueStart("p7:abc"), dna.hueStart("p7:abc"));
});

const firstColor = opts => createDna(fakeCanvas(), { ...opts, files: [{ id: "f", sizeBytes: 1, addedAt: 0, topic: "t" }] }).info().dots[0].color;

test("createDna: the seed picks the face; without one the name does, as before", () => {
  const byName = createDna(fakeCanvas(), { name: "Sales coach" }).info();
  assert.deepEqual(createDna(fakeCanvas(), { seed: "Sales coach", name: "Other" }).info(), byName);
  assert.equal(firstColor({ name: "Sales coach" }), dna.topicColor(0));
  const seed = Array.from({ length: 40 }, (_, i) => `p7:x${i}`).find(s => dna.hueStart(s) > 0);
  assert.equal(firstColor({ seed, name: "Sales coach" }), dna.topicColor(dna.hueStart(seed)));
  assert.equal(createDna(fakeCanvas(), { seed }).info().period, Math.round(makeLook(seed).period * 1000));
});

// A canvas that keeps what each frame drew: [{ a, x, y, s }] per drawImage.
const recCanvas = (css) => {
  const frames = []; let frame = [];
  const ctx = { globalAlpha: 1, setTransform() {}, clearRect() { frame = []; frames.push(frame); }, drawImage(_img, x, y, s) { frame.push({ a: ctx.globalAlpha, x: x + s / 2, y: y + s / 2, s }); } };
  return { canvas: { width: 0, height: 0, clientWidth: css, getContext: () => ctx }, frames };
};
const files3 = [0, 1, 2].map(i => ({ id: `f${i}`, name: `f${i}`, sizeBytes: 2 * MB, addedAt: i * 1000, topic: `t${i}` }));

test("still: lit at rest (.75), no blink or drift, two frames apart are the same picture, nothing left to draw", () => {
  const { canvas, frames } = recCanvas(40);
  const logo = createDna(canvas, { seed: "p7:abc", files: files3, still: true });
  assert.equal(logo.draw(1000, .016, false), false, "still at once: no frame loop needed");
  logo.draw(3000, 2, false);
  assert.deepEqual(frames[1], frames[0]);
  assert.ok(frames[0].every(d => d.a === .75));
  logo.notice();
  logo.draw(3100, .1, false);
  assert.deepEqual(frames[2], frames[0], "hover does nothing to a still icon");
});

test("still: every dot is at least 5 css px across, at 28 px too", () => {
  const { canvas, frames } = recCanvas(28);
  const many = Array.from({ length: 60 }, (_, i) => ({ id: `f${i}`, sizeBytes: 1, addedAt: i, topic: "t" }));
  createDna(canvas, { seed: "p7:abc", files: many, still: true }).draw(0, 0, false);
  assert.ok(frames[0].every(d => d.s * 28 / 56 >= 5 - 1e-9));
});

test("still: 28, 40 px are the same picture, only scaled", () => {
  const at = css => { const r = recCanvas(css); createDna(r.canvas, { seed: "p7:abc", files: files3, still: true }).draw(0, 0, false); return r.frames[0].map(d => [d.x, d.y]); };
  assert.deepEqual(at(28), at(40), "the box is the same; the canvas zooms it");
});

test("still: new files turn on one by one, then it stops", () => {
  const { canvas } = recCanvas(40);
  const logo = createDna(canvas, { seed: "p7:abc", files: files3.slice(0, 1), still: true });
  logo.setFiles(files3);
  const t = performance.now();
  assert.equal(logo.draw(t, .016, false), true, "still turning on");
  assert.equal(logo.draw(t + 5000, .016, false), false);
  assert.equal(logo.info().placed, 6);
});

test("the calm dot of an agent with no files is lit at .60", () => {
  const { canvas, frames } = recCanvas(28);
  createDna(canvas, { seed: "p7:abc", still: true }).draw(0, 0, false);
  assert.equal(frames[0].length, 1);
  assert.equal(frames[0][0].a, .6);
  assert.ok(frames[0][0].s * 28 / 56 >= 5 - 1e-9);
});
