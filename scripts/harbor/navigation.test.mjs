// Run with node --experimental-strip-types --test scripts/harbor/navigation.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { between, clear, course, distance, docks } from "../../src/components/harbor/navigation.ts";

function check(path) {
  for (const [i, point] of path.entries()) {
    assert.ok(Number.isFinite(point.x) && Number.isFinite(point.y));
    if (i) assert.ok(clear(path[i-1], point), JSON.stringify(path));
  }
}

test("all 11 berths are accessible, including after a course change", () => {
  const ports = Object.values(docks);
  assert.equal(ports.length, 11);
  for (const start of ports) {
    for (const [i, end] of ports.entries()) {
      if (start === end) continue;
      const path = course(start, end);
      check(path);
      assert.deepEqual(path.at(-1), end);
      const leg = Math.floor(path.length / 2);
      const mid = between(path[leg-1], path[leg], .37);
      const redirect = ports[(i + 1) % ports.length];
      const next = course(mid, redirect);
      check(next);
      assert.deepEqual(next[0], mid);
      assert.deepEqual(next.at(-1), redirect);
    }
  }
});

test("open sea, clicks on land, and clicks beyond the chart", () => {
  for (const port of Object.values(docks)) {
    for (const x of [-50, -6, 0, 5, 13, 24, 50]) {
      for (const y of [-30, 0, 6, 12, 16, 40]) {
        const path = course(port, {x, y});
        check(path);
        const end = path.at(-1);
        assert.ok(end.x >= -16 && end.x <= 40 && end.y >= -16 && end.y <= 28);
        assert.ok(clear(end, end));
      }
    }
  }
  const water = {x: -7.5, y: 5};
  assert.deepEqual(course(docks.school, water), [docks.school, water]);
  const crossing = course(docks.school, docks.civic);
  assert.ok(crossing.reduce((total, p, i) => total + (i ? distance(crossing[i-1], p) : 0), 0) < 30);
});
