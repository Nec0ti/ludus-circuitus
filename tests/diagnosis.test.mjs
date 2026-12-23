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

test("comparator has seven distinct classes and each diagnosis strategy replays each class", () => {
  const bp = DIAGNOSIS_EXAMPLES.find((e) => e.id === "comparator-2").blueprint;
  const cases = createFaultCases(bp);
  const measurement = measureDiagnosis(bp);
  assert.equal(measurement.distinguishableFaultCount, 7);
  assert.equal(measurement.indistinguishableGroups.length, 0);
  const session = createDiagnosisSession(bp, cases);
  for (const target of cases) {
    const result = session.diagnose([]);
    let observations = [];
    while (!result.solved && result.nextInput) {
      const observed = evaluate(
        target.nodeId
          ? {
              ...bp,
              nodes: bp.nodes.map((n) =>
                n.id === target.nodeId
                  ? { ...n, type: target.replacementType }
                  : n,
              ),
            }
          : bp,
        result.nextInput,
      ).outputs;
      observations.push({ inputs: result.nextInput, observed });
      const next = session.diagnose(observations);
      assert.ok(next.remainingCaseIds.includes(target.id));
      if (next.solved) break;
      assert.ok(next.nextInput);
      Object.assign(result, next);
    }
    assert.ok(
      session.diagnose(observations).remainingCaseIds.includes(target.id),
    );
  }
});

test("diagnosis rejects disconnected and module blocks before enumeration", () => {
  const bp = structuredClone(DIAGNOSIS_EXAMPLES[0].blueprint);
  bp.nodes.push({ id: "orphan", type: "and", name: "", x: 0, y: 0 });
  assert.throws(() => createDiagnosisSession(bp), /çıkışlara bağlı/);
  const moduleBp = structuredClone(DIAGNOSIS_EXAMPLES[0].blueprint);
  moduleBp.nodes.push({ id: "module", type: "module", name: "", x: 0, y: 0 });
  assert.throws(() => createDiagnosisSession(moduleBp), /Tanı sınırı/);
});
