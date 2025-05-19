import { test } from "node:test";
import assert from "node:assert/strict";
import { KNN } from "../docs/knn.js";

// deterministic "embeddings": each class clusters near a different axis, with noise
const base = { plastic: [1, 0, 0], glass: [0, 1, 0], metal: [0, 0, 1] };
const noisy = (v, n) => v.map((x) => x + (Math.sin(n * 12.9) * 0.08));

test("empty classifier predicts nothing", () => {
  assert.equal(new KNN().predict([1, 0, 0]), null);
});

test("learns to separate three clusters", () => {
  const knn = new KNN();
  for (const [label, v] of Object.entries(base)) for (let i = 0; i < 6; i++) knn.add(label, noisy(v, i));
  assert.equal(knn.size, 18);
  assert.deepEqual(knn.labels().sort(), ["glass", "metal", "plastic"]);
  assert.equal(knn.predict([0.9, 0.1, 0]).label, "plastic");
  assert.equal(knn.predict([0, 0.95, 0.05]).label, "glass");
  assert.equal(knn.predict([0.1, 0, 0.9]).label, "metal");
});

test("confidence is higher for a clear match than an ambiguous one", () => {
  const knn = new KNN();
  for (let i = 0; i < 5; i++) { knn.add("plastic", noisy([1, 0, 0], i)); knn.add("glass", noisy([0, 1, 0], i)); }
  const clear = knn.predict([1, 0, 0]);
  const ambiguous = knn.predict([0.7, 0.7, 0]);
  assert.ok(clear.confidence > ambiguous.confidence);
  assert.ok(clear.confidence > 0.8);
});

test("vectors are length-normalised, so magnitude doesn't matter", () => {
  const knn = new KNN();
  knn.add("plastic", [2, 0, 0]);   // long
  knn.add("glass", [0, 0.01, 0]);  // short
  assert.equal(knn.predict([100, 0, 0]).label, "plastic");
});

test("counts, removal and reported runner-up", () => {
  const knn = new KNN();
  for (let i = 0; i < 4; i++) knn.add("plastic", noisy([1, 0, 0], i));
  for (let i = 0; i < 2; i++) knn.add("glass", noisy([0, 1, 0], i));
  assert.equal(knn.countFor("plastic"), 4);
  const p = knn.predict([0.6, 0.5, 0], 6);
  assert.equal(p.label, "plastic");
  assert.equal(p.runnerUp, "glass");
  knn.removeLabel("plastic");
  assert.equal(knn.countFor("plastic"), 0);
  assert.equal(knn.predict([1, 0, 0]).label, "glass");
});

test("survives a save/load round trip", () => {
  const knn = new KNN();
  for (let i = 0; i < 5; i++) { knn.add("plastic", noisy([1, 0, 0], i)); knn.add("metal", noisy([0, 0, 1], i)); }
  const restored = KNN.fromJSON(JSON.parse(JSON.stringify(knn.toJSON())));
  assert.equal(restored.size, 10);
  assert.equal(restored.predict([0.9, 0, 0.1]).label, "plastic");
  assert.equal(restored.predict([0, 0, 1]).label, "metal");
});

test("rejects an unlabelled sample", () => {
  assert.throws(() => new KNN().add("", [1, 0, 0]));
});
