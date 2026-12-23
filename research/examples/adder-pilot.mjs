// Standalone full-adder fault-diagnosis pilot. Inputs are ordered as a,b,cin.
const vectors = Array.from({ length: 8 }, (_, n) => [(n >> 2) & 1, (n >> 1) & 1, n & 1]);
const gates = [['p', 'XOR', 0, 1], ['sum', 'XOR', 'p', 2], ['t', 'AND', 0, 1], ['u', 'AND', 'p', 2], ['carry', 'OR', 't', 'u']];
const evaluate = (input, replacement = -1, replacementGate = '') => {
  const value = {};
  gates.forEach(([name, normalGate, left, right], index) => {
    const a = typeof left === 'number' ? input[left] : value[left];
    const b = typeof right === 'number' ? input[right] : value[right];
    const gate = index === replacement ? replacementGate : normalGate;
    value[name] = gate === 'AND' ? a & b : gate === 'OR' ? a | b : a ^ b;
  });
  return `${value.sum}${value.carry}`;
};
const healthy = vectors.map(input => evaluate(input));
const faults = [];
gates.forEach(([, normalGate], index) => ['AND', 'OR', 'XOR'].filter(gate => gate !== normalGate).forEach(gate => faults.push({ name: `${index}:${gate}`, index, gate, outputs: vectors.map(input => evaluate(input, index, gate)) })));
const classes = [{ name: 'healthy', outputs: healthy }, ...faults.map(({ name, outputs }) => ({ name, outputs }))];
const equivalent = faults.filter(f => f.outputs.every((out, i) => out === healthy[i])).map(f => f.name);
const distinguishable = classes.filter(c => !equivalent.includes(c.name));
const signature = (candidate, selected) => selected.map(i => candidate.outputs[i]).join(',');
let bestFixed;
for (let mask = 0; mask < (1 << vectors.length); mask++) {
  const selected = vectors.map((_, i) => i).filter(i => mask & (1 << i));
  if (new Set(distinguishable.map(c => signature(c, selected))).size !== distinguishable.length) continue;
  if (!bestFixed || selected.length < bestFixed.length) bestFixed = selected;
}
const distinguish = (ids, candidates, depth = 0) => {
  if (candidates.length <= 1) return { depth: 0, leaf: candidates[0]?.name };
  let best;
  ids.forEach(i => {
    const buckets = new Map();
    candidates.forEach(c => buckets.set(c.outputs[i], [...(buckets.get(c.outputs[i]) ?? []), c]));
    if (buckets.size < 2) return;
    const children = [...buckets].map(([out, group]) => [out, distinguish(ids.filter(j => j !== i), group, depth + 1)]);
    const worst = 1 + Math.max(...children.map(([, child]) => child.depth));
    if (!best || worst < best.depth) best = { depth: worst, vector: vectors[i], children };
  });
  return best ?? { depth: Infinity, leaf: 'indistinguishable' };
};
const adaptive = distinguish(vectors.map((_, i) => i), distinguishable);
const trace = (node, actual) => {
  const path = [];
  while (node.vector) {
    const i = vectors.findIndex(v => v.join('') === node.vector.join(''));
    const out = actual.outputs[i]; path.push({ input: node.vector.join(''), output: out });
    node = node.children.find(([value]) => value === out)?.[1];
  }
  return { path, diagnosis: node.leaf };
};
const byName = name => distinguishable.find(c => c.name === name);
const demo = trace(adaptive, byName('0:AND'));
if (equivalent.join() !== '4:XOR' || distinguishable.length !== 10 || bestFixed?.length !== 4 || adaptive.depth !== 3) throw new Error('Unexpected diagnosis results');
console.log(JSON.stringify({ gateOrder: gates.map(([name]) => name), faultCount: faults.length, equivalent, diagnosableClassesIncludingHealthy: distinguishable.length, minimumFixedDiagnosis: bestFixed.map(i => vectors[i].join('')), adaptiveWorstCaseDepth: adaptive.depth, exampleTrace: demo }, null, 2));
