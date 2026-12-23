import test from "node:test";
import assert from "node:assert/strict";
import {
  DIAGNOSIS_EXAMPLES,
  enumerateInputs,
  createFaultCases,
  diagnose,
  measureDiagnosis,
  createDiagnosisSession,
} from "../assets/js/diagnosis.mjs";
import { evaluate, validateBlueprint } from "../assets/js/engine.mjs";

test("diagnosis examples are valid and enumerate every binary input", () => {
  for (const example of DIAGNOSIS_EXAMPLES) {
    assert.equal(validateBlueprint(example.blueprint), true);
    const rows = enumerateInputs(example.blueprint);
    assert.equal(
      rows.length,
      2 ** example.blueprint.nodes.filter((n) => n.type === "input").length,
    );
    assert.equal(new Set(rows.map((r) => JSON.stringify(r))).size, rows.length);
  }
});

test("fault inventory deterministically tests all AND/OR/XOR replacements plus healthy", () => {
  for (const { blueprint } of DIAGNOSIS_EXAMPLES) {
    const cases = createFaultCases(blueprint);
    assert.equal(cases[0].id, "healthy");
    assert.deepEqual(cases, createFaultCases(blueprint));
    for (const fault of cases.slice(1)) {
      assert.ok(["and", "or", "xor"].includes(fault.originalType));
      assert.ok(["and", "or", "xor"].includes(fault.replacementType));
      assert.notEqual(fault.originalType, fault.replacementType);
    }
  }
});

test("adaptive observations remove inconsistent hypotheses and suggest a fresh input", () => {
  const bp = DIAGNOSIS_EXAMPLES[0].blueprint;
  const reference = evaluate(bp, { a: 1, b: 1, cin: 0 }).outputs;
  const result = diagnose(bp, createFaultCases(bp), [
    { inputs: { a: 1, b: 1, cin: 0 }, observed: reference },
  ]);
  assert.ok(result.remainingCaseIds.length < createFaultCases(bp).length);
  assert.equal(result.solved, false);
  assert.ok(result.nextInput);
  assert.equal(result.observations[0].observed.sum, reference.sum);
  assert.ok(result.groups.some((g) => g.includesHealthy));
});

test("full binary truth tables report exact observational equivalence classes", () => {
  for (const { blueprint } of DIAGNOSIS_EXAMPLES) {
    const result = measureDiagnosis(blueprint);
    assert.equal(result.inputCount, enumerateInputs(blueprint).length);
    assert.equal(result.hypothesisCount, createFaultCases(blueprint).length);
    assert.ok(result.groups.flat().includes("healthy"));
  }
  const full = measureDiagnosis(DIAGNOSIS_EXAMPLES[0].blueprint);
  assert.ok(
    full.indistinguishableGroups.some((group) => group.includes("healthy")),
  );
});

test("adder examples match independent integer addition on every input vector", () => {
  for (const example of DIAGNOSIS_EXAMPLES.filter(
    (e) => e.id.startsWith("ripple-") || e.id === "full-adder",
  )) {
    const bits =
      example.id === "full-adder" ? 1 : Number(example.id.split("-")[1]);
    for (const inputs of enumerateInputs(example.blueprint)) {
      const a = Array.from(
        { length: bits },
        (_, i) => inputs[`a${i}`] ?? inputs.a,
      ).reduce((v, b, i) => v + (b << i), 0);
      const b = Array.from(
        { length: bits },
        (_, i) => inputs[`b${i}`] ?? inputs.b,
      ).reduce((v, b, i) => v + (b << i), 0);
      const cin = inputs.cin;
      const expected = a + b + cin;
      const actual = evaluate(example.blueprint, inputs).outputs;
      for (let i = 0; i < bits; i++)
        assert.equal(
          actual[`sum${i}`] ?? actual.sum,
          (expected >> i) & 1,
          `${example.id} ${JSON.stringify(inputs)}`,
        );
      assert.equal(
        actual.carry ?? actual.carry,
        (expected >> bits) & 1,
        `${example.id} carry ${JSON.stringify(inputs)}`,
      );
    }
  }
});

test("all example classes replay to their exact groups in at most four adaptive measures", () => {
  for (const { id, blueprint: bp } of DIAGNOSIS_EXAMPLES) {
    const cases = createFaultCases(bp);
    const measurement = measureDiagnosis(bp);
    const session = createDiagnosisSession(bp, cases);
    const classDepths = new Map();
    const classSignatures = new Map();
    for (const c of cases) {
      const changed = c.nodeId
        ? {
            ...bp,
            nodes: bp.nodes.map((n) =>
              n.id === c.nodeId ? { ...n, type: c.replacementType } : n,
            ),
          }
        : bp;
      const signature = session.inputs
        .map((input) => JSON.stringify(evaluate(changed, input).outputs))
        .join("|");
      if (!classSignatures.has(signature)) classSignatures.set(signature, []);
      classSignatures.get(signature).push(c.id);
    }
    for (const target of cases) {
      const targetBp = target.nodeId
        ? {
            ...bp,
            nodes: bp.nodes.map((n) =>
              n.id === target.nodeId
                ? { ...n, type: target.replacementType }
                : n,
            ),
          }
        : bp;
      const expectedClass = classSignatures.get(
        session.inputs
          .map((input) => JSON.stringify(evaluate(targetBp, input).outputs))
          .join("|"),
      );
      let observations = [];
      let result = session.diagnose(observations);
      let measures = 0;
      while (!result.solved && result.nextInput) {
        const observed = evaluate(targetBp, result.nextInput).outputs;
        observations.push({
          inputs: Object.fromEntries(
            Object.entries(result.nextInput).reverse(),
          ),
          observed: Object.fromEntries(Object.entries(observed).reverse()),
        });
        result = session.diagnose(observations);
        measures++;
        assert.ok(
          result.remainingCaseIds.includes(target.id),
          `${id}/${target.id}`,
        );
        assert.ok(measures <= 4, `${id}/${target.id} exceeded four measures`);
      }
      assert.equal(result.solved, true, `${id}/${target.id}`);
      assert.deepEqual(
        [...result.remainingCaseIds].sort(),
        [...expectedClass].sort(),
        `${id}/${target.id} exact class`,
      );
      const classKey = [...expectedClass].sort().join("|");
      if (!classDepths.has(classKey)) classDepths.set(classKey, measures);
    }
    assert.equal(
      Math.max(...classDepths.values()),
      measurement.worstCaseAdaptiveQueries,
      `${id} worst depth`,
    );
    assert.ok(
      Math.abs(
        [...classDepths.values()].reduce((sum, depth) => sum + depth, 0) /
          classDepths.size -
          measurement.meanAdaptiveQueries,
      ) < 1e-12,
      `${id} class-weighted mean`,
    );
  }
});

test("arithmetic examples and comparator match independent models on every input", () => {
  const bp = DIAGNOSIS_EXAMPLES.find((e) => e.id === "comparator-2").blueprint;
  assert.equal(measureDiagnosis(bp).distinguishableFaultCount, 7);
  for (const input of enumerateInputs(bp)) {
    const a = input.a0 + 2 * input.a1;
    const b = input.b0 + 2 * input.b1;
    assert.equal(
      evaluate(bp, input).outputs.equal,
      Number(a === b),
      JSON.stringify(input),
    );
  }
  for (const example of DIAGNOSIS_EXAMPLES.filter(
    (e) => e.id.startsWith("ripple-") || e.id === "full-adder",
  )) {
    const bits =
      example.id === "full-adder" ? 1 : Number(example.id.split("-")[1]);
    for (const inputs of enumerateInputs(example.blueprint)) {
      const a = Array.from(
        { length: bits },
        (_, i) => inputs[`a${i}`] ?? inputs.a,
      ).reduce((v, b, i) => v + (b << i), 0);
      const b = Array.from(
        { length: bits },
        (_, i) => inputs[`b${i}`] ?? inputs.b,
      ).reduce((v, b, i) => v + (b << i), 0);
      const expected = a + b + inputs.cin;
      const actual = evaluate(example.blueprint, inputs).outputs;
      for (let i = 0; i < bits; i++)
        assert.equal(actual[`sum${i}`] ?? actual.sum, (expected >> i) & 1);
      assert.equal(actual.carry, (expected >> bits) & 1);
    }
  }
});

test("empty remaining hypothesis set is not solved", () => {
  const bp = DIAGNOSIS_EXAMPLES[0].blueprint;
  const result = createDiagnosisSession(bp).diagnose([
    { inputs: { a: 0, b: 0, cin: 0 }, observed: { sum: 1, carry: 1 } },
  ]);
  assert.deepEqual(result.remainingCaseIds, []);
  assert.equal(result.solved, false);
});

test("diagnosis rejects disconnected and module blocks before enumeration", () => {
  const bp = structuredClone(DIAGNOSIS_EXAMPLES[0].blueprint);
  bp.nodes.push({ id: "orphan", type: "and", name: "", x: 0, y: 0 });
  assert.throws(() => createDiagnosisSession(bp), /çıkışlara bağlı/);
  const moduleBp = structuredClone(DIAGNOSIS_EXAMPLES[0].blueprint);
  moduleBp.nodes.push({ id: "module", type: "module", name: "", x: 0, y: 0 });
  assert.throws(() => createDiagnosisSession(moduleBp), /Tanı sınırı/);
});
