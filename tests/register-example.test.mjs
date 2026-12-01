import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createState, evaluate, reset, tick, validateBlueprint, X } from "../assets/js/engine.mjs";

const blueprint = JSON.parse(await readFile(new URL("../assets/examples/one-bit-register.bp", import.meta.url), "utf8"));

test("the clock lesson's downloadable blueprint demonstrates hold-until-rising-edge behavior", () => {
  validateBlueprint(blueprint);
  const initial = createState(blueprint);
  assert.deepEqual(evaluate(blueprint, { D: 1 }, initial).outputs, { Q: X });
  assert.deepEqual(evaluate(blueprint, { D: 1 }, reset(blueprint)).outputs, { Q: 0 });

  const afterFirstTick = tick(blueprint, { D: 1 }, reset(blueprint));
  assert.deepEqual(evaluate(blueprint, { D: 1 }, afterFirstTick).outputs, { Q: 1 });
  assert.deepEqual(evaluate(blueprint, { D: 0 }, afterFirstTick).outputs, { Q: 1 });

  const afterSecondTick = tick(blueprint, { D: 0 }, afterFirstTick);
  assert.deepEqual(evaluate(blueprint, { D: 0 }, afterSecondTick).outputs, { Q: 0 });
});
