// A small k-nearest-neighbours classifier over feature vectors (image embeddings).
// This is the "learning" part of binwise: MobileNet turns a photo into a vector,
// and this decides which category the vector is closest to. Pure and testable.

function norm(vec) {
  let s = 0;
  for (const v of vec) s += v * v;
  s = Math.sqrt(s) || 1;
  return Float32Array.from(vec, (v) => v / s);
}

function dot(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s; // cosine similarity, since both are unit vectors
}

export class KNN {
  constructor() {
    this.examples = []; // { label, vec (unit) }
  }

  add(label, vec) {
    if (!label) throw new Error("a sample needs a label");
    this.examples.push({ label, vec: norm(vec) });
    return this.countFor(label);
  }

  /** Nearest-neighbour vote. Returns null until there's at least one example. */
  predict(vec, k = 5) {
    if (!this.examples.length) return null;
    const q = norm(vec);
    const scored = this.examples
      .map((e) => ({ label: e.label, sim: dot(q, e.vec) }))
      .sort((a, b) => b.sim - a.sim)
      .slice(0, Math.min(k, this.examples.length));
    // weight each neighbour by its similarity, so a close match counts more
    const votes = new Map();
    for (const s of scored) votes.set(s.label, (votes.get(s.label) || 0) + Math.max(0, s.sim));
    const total = [...votes.values()].reduce((a, b) => a + b, 0) || 1;
    const ranked = [...votes.entries()].sort((a, b) => b[1] - a[1]);
    return {
      label: ranked[0][0],
      confidence: ranked[0][1] / total,
      bestSimilarity: scored[0].sim,
      runnerUp: ranked[1] ? ranked[1][0] : null,
    };
  }

  labels() {
    return [...new Set(this.examples.map((e) => e.label))];
  }
  countFor(label) {
    return this.examples.filter((e) => e.label === label).length;
  }
  get size() {
    return this.examples.length;
  }
  removeLabel(label) {
    this.examples = this.examples.filter((e) => e.label !== label);
  }
  clear() {
    this.examples = [];
  }

  toJSON() {
    return {
      v: 1,
      examples: this.examples.map((e) => ({ label: e.label, vec: Array.from(e.vec) })),
    };
  }
  static fromJSON(obj) {
    const k = new KNN();
    if (obj && Array.isArray(obj.examples)) {
      for (const e of obj.examples) k.examples.push({ label: e.label, vec: Float32Array.from(e.vec) });
    }
    return k;
  }
}
