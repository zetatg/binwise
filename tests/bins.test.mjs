import { test } from "node:test";
import assert from "node:assert/strict";
import { CATEGORIES, lookup, categoryNames } from "../docs/bins.js";

test("every category is complete and well-formed", () => {
  const ids = new Set();
  for (const c of CATEGORIES) {
    for (const field of ["id", "name", "color", "examples", "bin", "note"]) {
      assert.ok(c[field], `${c.id} missing ${field}`);
    }
    assert.match(c.color, /^#[0-9a-f]{6}$/i);
    assert.equal(typeof c.recyclable, "boolean");
    assert.ok(!ids.has(c.id), `duplicate id ${c.id}`);
    ids.add(c.id);
  }
});

test("has the categories that matter, including a safe default and e-waste", () => {
  const ids = CATEGORIES.map((c) => c.id);
  for (const must of ["plastic", "paper", "glass", "metal", "organic", "ewaste", "general"]) {
    assert.ok(ids.includes(must), `missing ${must}`);
  }
});

test("e-waste never points at a normal bin", () => {
  assert.match(lookup("ewaste").bin, /collection point|NEVER/i);
});

test("lookup and names", () => {
  assert.equal(lookup("glass").name, "Glass");
  assert.equal(lookup("nope"), null);
  assert.equal(categoryNames().length, CATEGORIES.length);
});
