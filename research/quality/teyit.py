"""Run from repo root with Python 3 and Node.js. No third-party modules."""
from collections import defaultdict
from itertools import combinations, product
from pathlib import Path
from statistics import mean
import csv
import json
import subprocess
import sys

if not __debug__:
    raise SystemExit("Doğrulama için Python -O seçeneğini kullanmayın.")

# Rebuild the gates and the nets from equations, without using the BP graph.
OPS = {"and": int.__and__, "or": int.__or__, "xor": int.__xor__}


def circuit(name, bits, fault="healthy", inventory=None):
    def gate(label, op, a, b):
        if inventory is not None:
            inventory[label] = op
        for other in OPS:
            if fault == f"{label}:{op}->{other}":
                return OPS[other](a, b)
        return OPS[op](a, b)

    if name == "comparator-2":
        x = 1 - gate("x0", "xor", *bits[:2])
        y = 1 - gate("x1", "xor", *bits[2:])
        return str(gate("eq1", "and", x, y))
    carry, sums = bits[-1], []
    width = len(bits) // 2
    for i in range(width):
        a, b = bits[2*i:2*i+2]
        suffix = str(i) if width > 1 else ""
        p = gate("p"+suffix, "xor", a, b)
        sums.append(gate("s"+suffix if suffix else "sum", "xor", p, carry))
        g = gate("g"+suffix, "and", a, b)
        h = gate("h"+suffix, "and", p, carry)
        out = "carry" if width == 1 else ("cout" if i == width-1 else "c"+suffix)
        carry = gate(out, "or", g, h)
    return "".join(map(str, sums+[carry]))


# Get actual app outputs by named pins so JS property order cannot mask a mistake.
dump = """
import {DIAGNOSIS_EXAMPLES,createFaultCases,enumerateInputs} from './assets/js/diagnosis.mjs';
import {evaluate} from './assets/js/engine.mjs';
const data = {};
for (const {id,blueprint} of DIAGNOSIS_EXAMPLES) {
  const rows = data[id] = {};
  for (const c of createFaultCases(blueprint)) {
    const bp = structuredClone(blueprint);
    if (c.nodeId) bp.nodes.find(n => n.id === c.nodeId).type = c.replacementType;
    rows[c.id] = enumerateInputs(bp).map(i => evaluate(bp,i).outputs);
  }
}
console.log(JSON.stringify(data));
"""
actual = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", dump]))
folder = Path(__file__).resolve().parent
reported = json.loads((folder/"diagnosis-results.json").read_text())["measurements"]
assert [m["exampleId"] for m in reported] == list(actual)
writer = csv.writer(sys.stdout, lineterminator="\n")
writer.writerow(["devre", "sinif_uyeleri", "sabit", "uyarlamali", "sabit_izi", "uyarlamali_iz"])
total = 0
for m in reported:
    name = m["exampleId"]
    size = {"full-adder": 3, "ripple-2": 5, "ripple-3": 7, "comparator-2": 4}[name]
    pins = {3: ["sum", "carry"], 4: ["equal"], 5: ["sum0", "sum1", "carry"],
            7: ["sum0", "sum1", "sum2", "carry"]}[size]
    vectors = list(product((0, 1), repeat=size))
    inventory = {}
    circuit(name, vectors[0], inventory=inventory)
    faults = ["healthy"] + [f"{k}:{op}->{v}" for k, op in inventory.items() for v in OPS if op != v]
    assert set(faults) == set(actual[name])
    groups = defaultdict(list)
    for fault in faults:
        row = tuple(circuit(name, v, fault) for v in vectors)
        observed = tuple("".join(str(o[p]) for p in pins) for o in actual[name][fault])
        assert row == observed, (name, fault)
        groups[row].append(fault)
        total += len(row)
    assert {frozenset(g) for g in groups.values()} == {frozenset(g) for g in m["groups"]}
    rows = list(groups)
    pairs = set(combinations(range(len(rows)), 2))
    cover = [{(a,b) for a,b in pairs if rows[a][j] != rows[b][j]} for j in range(len(vectors))]

    def pick(left):
        j = max(range(len(cover)), key=lambda k: len(left & cover[k]))
        assert left & cover[j]
        return j

    order, left = [], pairs.copy()
    while left:
        j = pick(left)
        order.append(j)
        left -= cover[j]
    assert [vectors[j] for j in order] == [tuple(x.values()) for x in m["fixedGreedyOrder"]]
    depths = [[], []]
    for target, row in enumerate(rows):
        traces = []
        for adaptive in (False, True):
            remaining = list(range(len(rows)))
            trace = []
            while len(remaining) > 1:
                j = pick(set(combinations(remaining, 2))) if adaptive else order[len(trace)]
                remaining = [i for i in remaining if rows[i][j] == row[j]]
                trace.append("".join(map(str, vectors[j]))+"→"+row[j])
            assert remaining == [target]
            depths[adaptive].append(len(trace))
            traces.append(" / ".join(trace))
        writer.writerow([name, " | ".join(groups[row]), *[x[-1] for x in depths], *traces])
    for counts, method in zip(depths, ("FixedGreedy", "Adaptive")):
        assert max(counts) == m["worstCase"+method+"Queries"]
        assert abs(mean(counts)-m["mean"+method+"Queries"]) < 1e-10
    print(name, len(groups), *[f"{sum(x)}/{len(x)}" for x in depths], file=sys.stderr)
assert total == 4840
print(total, "çıkış vektörü eşleşti.", file=sys.stderr)
