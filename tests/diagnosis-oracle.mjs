import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import {
  DIAGNOSIS_EXAMPLES,
  createFaultCases,
  enumerateInputs,
} from "../assets/js/diagnosis.mjs";
import { evaluate, generateVerilog } from "../assets/js/engine.mjs";

const dir = await mkdtemp(join(tmpdir(), "diagnosis-oracle-"));
let count = 0;
try {
  for (const example of DIAGNOSIS_EXAMPLES)
    for (const fault of createFaultCases(example.blueprint)) {
      const bp = structuredClone(example.blueprint);
      if (fault.nodeId)
        bp.nodes.find((n) => n.id === fault.nodeId).type =
          fault.replacementType;
      const inputs = enumerateInputs(bp),
        ins = bp.nodes.filter((n) => n.type === "input"),
        outs = bp.nodes.filter((n) => n.type === "output");
      const dut = generateVerilog(bp);
      const regs = ins.map((n) => `reg ${n.name};`).join(" "),
        wires = outs.map((n) => `wire ${n.name};`).join(" ");
      const lines = inputs
        .map(
          (row, index) =>
            `  ${ins.map((n) => `${n.name}=${row[n.name]};`).join(" ")} #1; $display("R${index} ${outs.map((n) => "%b").join(" ")}", ${outs.map((n) => n.name).join(",")});`,
        )
        .join("\n");
      const bench = `module tb; ${regs} ${wires} ${bp.name} dut(${[...ins, ...outs].map((n) => `.${n.name}(${n.name})`).join(",")}); initial begin ${lines} $finish; end endmodule`;
      const file = join(dir, "dut.v");
      await writeFile(file, `${dut}\n${bench}\n`);
      const compile = spawnSync(
        "iverilog",
        ["-g2012", "-o", join(dir, "sim"), file],
        { encoding: "utf8" },
      );
      assert.equal(compile.status, 0, compile.stderr);
      const sim = spawnSync("vvp", [join(dir, "sim")], { encoding: "utf8" });
      assert.equal(sim.status, 0, sim.stderr);
      const rows = sim.stdout
        .split(/\r?\n/)
        .filter((line) => line.startsWith("R"));
      assert.equal(rows.length, inputs.length);
      rows.forEach((line, index) => {
        const actual = line.split(" ").slice(1);
        const expected = outs.map((n) =>
          String(evaluate(bp, inputs[index]).outputs[n.name]),
        );
        assert.deepEqual(
          actual,
          expected,
          `${example.id}/${fault.id}/${JSON.stringify(inputs[index])}`,
        );
        count++;
      });
    }
  console.log(
    `Diagnosis oracle matched ${count} circuit/input cases across all hypotheses.`,
  );
} finally {
  await rm(dir, { recursive: true, force: true });
}
