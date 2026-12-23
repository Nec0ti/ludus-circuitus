import { evaluate } from "./engine.mjs";

const clone = (value) => structuredClone(value);
const stable = (value) =>
  Array.isArray(value)
    ? value.map(stable)
    : value && typeof value === "object"
      ? Object.fromEntries(
          Object.keys(value)
            .sort()
            .map((k) => [k, stable(value[k])]),
        )
      : value;
const stableKey = (value) => JSON.stringify(stable(value));
const inputKey = stableKey;
const node = (id, type, name = "", x = 0, y = 0, width) => ({
  id,
  type,
  name,
  x,
  y,
  ...(width ? { width } : {}),
});
const wire = (from, to, port) => ({
  from: { node: from, port: "out" },
  to: { node: to, port },
});

function fullAdder() {
  const nodes = [
    node("a", "input", "a"),
    node("b", "input", "b"),
    node("cin", "input", "cin"),
    node("p", "xor"),
    node("sum", "xor"),
    node("g", "and"),
    node("h", "and"),
    node("carry", "or"),
    node("os", "output", "sum"),
    node("oc", "output", "carry"),
  ];
  return {
    version: 1,
    name: "full_adder",
    nodes,
    wires: [
      wire("a", "p", "a"),
      wire("b", "p", "b"),
      wire("p", "sum", "a"),
      wire("cin", "sum", "b"),
      wire("a", "g", "a"),
      wire("b", "g", "b"),
      wire("p", "h", "a"),
      wire("cin", "h", "b"),
      wire("g", "carry", "a"),
      wire("h", "carry", "b"),
      wire("sum", "os", "in"),
      wire("carry", "oc", "in"),
    ],
  };
}

function rippleAdder(bits) {
  const nodes = [],
    wires = [];
  for (let i = 0; i < bits; i++)
    nodes.push(
      node(`a${i}`, "input", `a${i}`),
      node(`b${i}`, "input", `b${i}`),
    );
  nodes.push(node("cin", "input", "cin"));
  for (let i = 0; i < bits; i++) {
    nodes.push(
      node(`p${i}`, "xor"),
      node(`s${i}`, "xor"),
      node(`g${i}`, "and"),
      node(`h${i}`, "and"),
    );
    const carryIn = i ? `c${i - 1}` : "cin";
    if (i < bits - 1) nodes.push(node(`c${i}`, "or"));
    wires.push(
      wire(`a${i}`, `p${i}`, "a"),
      wire(`b${i}`, `p${i}`, "b"),
      wire(`p${i}`, `s${i}`, "a"),
      wire(carryIn, `s${i}`, "b"),
      wire(`a${i}`, `g${i}`, "a"),
      wire(`b${i}`, `g${i}`, "b"),
      wire(`p${i}`, `h${i}`, "a"),
      wire(carryIn, `h${i}`, "b"),
    );
    if (i < bits - 1)
      wires.push(wire(`g${i}`, `c${i}`, "a"), wire(`h${i}`, `c${i}`, "b"));
    nodes.push(node(`os${i}`, "output", `sum${i}`));
    wires.push(wire(`s${i}`, `os${i}`, "in"));
  }
  const last = bits - 1;
  nodes.push(node("cout", "or"), node("oc", "output", "carry"));
  wires.push(
    wire(`g${last}`, "cout", "a"),
    wire(`h${last}`, "cout", "b"),
    wire("cout", "oc", "in"),
  );
  return { version: 1, name: `ripple_${bits}`, nodes, wires };
}

function comparator(bits = 2) {
  const bp = { version: 1, name: "comparator", nodes: [], wires: [] };
  for (let i = 0; i < bits; i++)
    bp.nodes.push(
      node(`a${i}`, "input", `a${i}`),
      node(`b${i}`, "input", `b${i}`),
    );
  bp.nodes.push(node("eqout", "output", "equal"));
  let previousEq;
  for (let i = 0; i < bits; i++) {
    bp.nodes.push(node(`x${i}`, "xor"), node(`same${i}`, "not"));
    bp.wires.push(
      wire(`a${i}`, `x${i}`, "a"),
      wire(`b${i}`, `x${i}`, "b"),
      wire(`x${i}`, `same${i}`, "in"),
    );
    if (i === 0) previousEq = `same${i}`;
    else {
      bp.nodes.push(node(`eq${i}`, "and"));
      bp.wires.push(
        wire(previousEq, `eq${i}`, "a"),
        wire(`same${i}`, `eq${i}`, "b"),
      );
      previousEq = `eq${i}`;
    }
    // greater-than term is a_i AND NOT b_i, gated by equality of all more-significant bits in the complete comparator below.
  }
  bp.wires.push(wire(previousEq, "eqout", "in"));
  // Equality comparator example deliberately isolates the diagnostic from unsupported arithmetic.
  return bp;
}

export const DIAGNOSIS_EXAMPLES = [
  { id: "full-adder", title: "Tam toplayıcı", blueprint: fullAdder() },
  {
    id: "ripple-2",
    title: "2 bitlik ripple toplayıcı",
    blueprint: rippleAdder(2),
  },
  {
    id: "ripple-3",
    title: "3 bitlik ripple toplayıcı",
    blueprint: rippleAdder(3),
  },
  {
    id: "comparator-2",
    title: "2 bitlik eşitlik karşılaştırıcısı",
    blueprint: comparator(2),
  },
];

export function enumerateInputs(bp) {
  const inputs = bp.nodes.filter((n) => n.type === "input");
  if (inputs.length > 20)
    throw new RangeError(
      "Eksiksif tanı için en çok 20 giriş biti desteklenir.",
    );
  const rows = [];
  const count = 2 ** inputs.length;
  for (let mask = 0; mask < count; mask++) {
    const row = {};
    inputs.forEach(
      (n, i) => (row[n.name] = (mask >> (inputs.length - i - 1)) & 1),
    );
    rows.push(row);
  }
  return rows;
}

export function createFaultCases(bp) {
  return [
    { id: "healthy", nodeId: null, originalType: null, replacementType: null },
    ...bp.nodes
      .filter((n) => ["and", "or", "xor"].includes(n.type))
      .flatMap((n) =>
        ["and", "or", "xor"]
          .filter((t) => t !== n.type)
          .map((t) => ({
            id: `${n.id}:${n.type}->${t}`,
            nodeId: n.id,
            originalType: n.type,
            replacementType: t,
          })),
      ),
  ];
}

const applyFault = (bp, c) => {
  const changed = clone(bp);
  if (c.nodeId)
    changed.nodes.find((n) => n.id === c.nodeId).type = c.replacementType;
  return changed;
};
const signature = (bp, inputs) => JSON.stringify(evaluate(bp, inputs).outputs);
function checkLimits(bp) {
  const inputBits = bp.nodes
    .filter((n) => n.type === "input")
    .reduce((sum, n) => sum + (n.width ?? 1), 0);
  const candidates = bp.nodes.filter((n) =>
    ["and", "or", "xor"].includes(n.type),
  ).length;
  if (
    inputBits > 7 ||
    candidates > 20 ||
    bp.nodes.length > 40 ||
    bp.nodes.some(
      (n) =>
        ![
          "input",
          "output",
          "and",
          "or",
          "xor",
          "not",
          "constant",
          "mux",
        ].includes(n.type) || (n.width ?? 1) !== 1,
    )
  )
    throw new RangeError(
      "Tanı sınırı aşıldı. En çok 7 tek bit giriş, 20 AND/OR/XOR adayı ve 40 tek bitli, kayıtsız blok desteklenir.",
    );
  const byId = new Map(bp.nodes.map((n) => [n.id, n]));
  const reachable = new Set(
    bp.nodes.filter((n) => n.type === "output").map((n) => n.id),
  );
  let changed = true;
  while (changed) {
    changed = false;
    for (const wire of bp.wires)
      if (reachable.has(wire.to.node) && !reachable.has(wire.from.node)) {
        reachable.add(wire.from.node);
        changed = true;
      }
  }
  if (
    reachable.size !== bp.nodes.length ||
    bp.nodes.some((n) => !byId.has(n.id))
  )
    throw new RangeError("Tanı için tüm bloklar çıkışlara bağlı olmalıdır.");
}

export function createDiagnosisSession(bp, faultCases = createFaultCases(bp)) {
  checkLimits(bp);
  const inputs = enumerateInputs(bp);
  const cases = faultCases.map((c) => ({ ...c, bp: applyFault(bp, c) }));
  const table = new Map(
    cases.map((c) => [
      c.id,
      new Map(
        inputs.map((input) => [
          inputKey(input),
          stableKey(evaluate(c.bp, input).outputs),
        ]),
      ),
    ]),
  );
  const classes = new Map();
  for (const c of cases) {
    const signatureKey = inputs
      .map((input) => table.get(c.id).get(inputKey(input)))
      .join("|");
    if (!classes.has(signatureKey)) classes.set(signatureKey, []);
    classes.get(signatureKey).push(c);
  }
  return {
    inputs,
    cases: cases.map(({ bp: _bp, ...c }) => c),
    diagnose(observations = []) {
      const remaining = cases.filter((c) =>
        observations.every(
          (o) =>
            table.get(c.id).get(inputKey(o.inputs)) === stableKey(o.observed),
        ),
      );
      const grouped = new Map();
      for (const c of remaining) {
        const sig = inputs
          .map((input) => table.get(c.id).get(inputKey(input)))
          .join("|");
        if (!grouped.has(sig)) grouped.set(sig, []);
        grouped.get(sig).push(c);
      }
      const groups = [...grouped.values()].map((members) => ({
        caseIds: members.map((c) => c.id),
        candidates: members
          .filter((c) => c.nodeId)
          .map(({ nodeId, originalType, replacementType }) => ({
            nodeId,
            originalType,
            replacementType,
          })),
        indistinguishable: members.length > 1,
        includesHealthy: members.some((c) => !c.nodeId),
      }));
      const uniqueRemaining = [...grouped.keys()];
      let nextInput = null,
        best = -1;
      if (uniqueRemaining.length > 1)
        for (const candidate of inputs) {
          if (
            observations.some((o) => inputKey(o.inputs) === inputKey(candidate))
          )
            continue;
          const values = uniqueRemaining.map((sig) =>
            table.get(grouped.get(sig)[0].id).get(inputKey(candidate)),
          );
          let pairs = 0;
          for (let a = 0; a < values.length; a++)
            for (let b = a + 1; b < values.length; b++)
              if (values[a] !== values[b]) pairs++;
          if (pairs > best) {
            best = pairs;
            nextInput = candidate;
          }
        }
      return {
        groups,
        observations: observations.map((o) => ({
          inputs: o.inputs,
          observed: stable(evaluate(bp, o.inputs).outputs),
          eliminatedCaseIds: cases
            .filter(
              (c) =>
                table.get(c.id).get(inputKey(o.inputs)) !==
                stableKey(o.observed),
            )
            .map((c) => c.id),
        })),
        remainingCaseIds: remaining.map((c) => c.id),
        solved: uniqueRemaining.length === 1,
        nextInput,
        strategy: "greedy-pair-separation",
      };
    },
  };
}

export function diagnose(
  bp,
  faultCases = createFaultCases(bp),
  observations = [],
) {
  return createDiagnosisSession(bp, faultCases).diagnose(observations);
}

export function measureDiagnosis(bp) {
  checkLimits(bp);
  const cases = createFaultCases(bp),
    inputs = enumerateInputs(bp),
    hypotheses = cases.map((c) => ({ c, bp: applyFault(bp, c) }));
  const groups = new Map();
  for (const h of hypotheses) {
    const s = inputs.map((i) => signature(h.bp, i)).join("|");
    if (!groups.has(s)) groups.set(s, []);
    groups.get(s).push(h.c.id);
  }
  const indistinguishableGroups = [...groups.values()].filter(
    (g) => g.length > 1,
  );
  const representatives = [...groups.values()].map((ids) =>
    hypotheses.find((h) => h.c.id === ids[0]),
  );
  const matrix = representatives.map((h) =>
    inputs.map((i) => signature(h.bp, i)),
  );
  const classCount = representatives.length;
  function fixedSetSize(limit = inputs.length) {
    if (classCount <= 1) return 0;
    const pairCount = (classCount * (classCount - 1)) / 2,
      masks = inputs.map((_, j) => {
        let mask = 0n,
          k = 0;
        for (let a = 0; a < classCount; a++)
          for (let b = a + 1; b < classCount; b++, k++)
            if (matrix[a][j] !== matrix[b][j]) mask |= 1n << BigInt(k);
        return mask;
      });
    const full = (1n << BigInt(pairCount)) - 1n;
    for (let size = 1; size <= limit; size++) {
      let found = false;
      function visit(start, left, covered) {
        if (found) return;
        if (left === 0) {
          found = covered === full;
          return;
        }
        for (let j = start; j <= masks.length - left; j++)
          visit(j + 1, left - 1, covered | masks[j]);
      }
      visit(0, size, 0n);
      if (found) return size;
    }
    return limit;
  }
  let unresolved = new Set();
  for (let a = 0; a < classCount; a++)
    for (let b = a + 1; b < classCount; b++) unresolved.add(`${a},${b}`);
  const used = new Set(),
    fixedOrder = [];
  while (unresolved.size) {
    let bestInput = -1,
      bestPairs = 0;
    for (let j = 0; j < inputs.length; j++)
      if (!used.has(j)) {
        let pairs = 0;
        for (const key of unresolved) {
          const [a, b] = key.split(",").map(Number);
          if (matrix[a][j] !== matrix[b][j]) pairs++;
        }
        if (pairs > bestPairs) {
          bestPairs = pairs;
          bestInput = j;
        }
      }
    if (bestInput < 0) break;
    used.add(bestInput);
    fixedOrder.push(inputs[bestInput]);
    for (const key of [...unresolved]) {
      const [a, b] = key.split(",").map(Number);
      if (matrix[a][bestInput] !== matrix[b][bestInput]) unresolved.delete(key);
    }
  }
  const fixedGreedyQueries = fixedOrder.length;
  const fixedDepths = representatives
    .map((h, index) => {
      for (let depth = 1; depth <= fixedOrder.length; depth++) {
        const key = (idx) =>
          fixedOrder
            .slice(0, depth)
            .map(
              (input) =>
                matrix[idx][
                  inputs.findIndex((i) => inputKey(i) === inputKey(input))
                ],
            )
            .join("|");
        if (
          representatives.every(
            (_, other) => other === index || key(other) !== key(index),
          )
        )
          return depth;
      }
      return null;
    })
    .filter((d) => d !== null);
  const fixedMean = fixedDepths.length
    ? fixedDepths.reduce((a, b) => a + b, 0) / fixedDepths.length
    : 0;
  const fixedWorst = fixedDepths.length ? Math.max(...fixedDepths) : 0;
  function treeStats(ids, available) {
    if (ids.length <= 1) return { worst: 0, total: 0, count: ids.length };
    let bestJ = -1,
      bestPairs = -1,
      bestBuckets = null;
    for (let j = 0; j < inputs.length; j++)
      if (available.has(j)) {
        const buckets = new Map();
        for (const i of ids) {
          const v = matrix[i][j];
          if (!buckets.has(v)) buckets.set(v, []);
          buckets.get(v).push(i);
        }
        let pairs = 0;
        for (const a of ids)
          for (const b of ids)
            if (a < b && matrix[a][j] !== matrix[b][j]) pairs++;
        if (pairs > bestPairs) {
          bestJ = j;
          bestPairs = pairs;
          bestBuckets = buckets;
        }
      }
    if (bestJ < 0 || bestPairs <= 0)
      return { worst: 0, total: 0, count: ids.length };
    const next = new Set(available);
    next.delete(bestJ);
    const children = [...bestBuckets.values()].map((bucket) =>
      treeStats(bucket, next),
    );
    return {
      worst: 1 + Math.max(...children.map((c) => c.worst)),
      total: ids.length + children.reduce((n, c) => n + c.total, 0),
      count: ids.length,
    };
  }
  const adaptive = treeStats(
      Array.from({ length: classCount }, (_, i) => i),
      new Set(inputs.map((_, i) => i)),
    ),
    fixedOptimalQueries = inputs.length <= 16 ? fixedSetSize() : null;
  return {
    exampleId:
      DIAGNOSIS_EXAMPLES.find((e) => e.blueprint.name === bp.name)?.id ??
      bp.name,
    inputCount: inputs.length,
    faultCount: cases.length - 1,
    hypothesisCount: cases.length,
    indistinguishableGroups,
    distinguishableFaultCount: classCount,
    worstCaseAdaptiveQueries: adaptive.worst,
    meanAdaptiveQueries: classCount ? adaptive.total / classCount : 0,
    fixedOptimalQueries,
    fixedGreedyQueries,
    worstCaseFixedGreedyQueries: fixedWorst,
    meanFixedGreedyQueries: fixedMean,
    fixedClassDepths: fixedDepths,
    fixedGreedyOrder: fixedOrder,
    fixedAllInputQueries: inputs.length,
    greedyRule:
      "maximum unresolved hypothesis pairs separated; ties use first enumerated input; adaptive recomputes after each observation",
    groups: [...groups.values()],
  };
}
