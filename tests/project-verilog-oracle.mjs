import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { evaluateProject, generateProjectVerilog } from "../assets/js/project.mjs";

const halfAdder = { id: "adder", name: "adder.bp", bp: {
  version: 1, name: "adder", nodes: [
    { id: "a", type: "input", name: "a", x: 0, y: 0 },
    { id: "b", type: "input", name: "b", x: 0, y: 1 },
    { id: "sum", type: "xor", name: "", x: 1, y: 0 },
    { id: "carry", type: "and", name: "", x: 1, y: 1 },
    { id: "s", type: "output", name: "sum", x: 2, y: 0 },
    { id: "c", type: "output", name: "carry", x: 2, y: 1 }
  ], wires: [
    { from: { node: "a", port: "out" }, to: { node: "sum", port: "a" } },
    { from: { node: "b", port: "out" }, to: { node: "sum", port: "b" } },
    { from: { node: "a", port: "out" }, to: { node: "carry", port: "a" } },
    { from: { node: "b", port: "out" }, to: { node: "carry", port: "b" } },
    { from: { node: "sum", port: "out" }, to: { node: "s", port: "in" } },
    { from: { node: "carry", port: "out" }, to: { node: "c", port: "in" } }
  ]
} };
const halfAdderTop = { id: "adder-top", name: "adder_top.bp", bp: {
  version: 1, name: "adder_top", nodes: [
    { id: "x", type: "input", name: "x", x: 0, y: 0 },
    { id: "y", type: "input", name: "y", x: 0, y: 1 },
    { id: "u", type: "module", module: "adder", name: "u1", x: 1, y: 0 },
    { id: "sum", type: "output", name: "sum", x: 2, y: 0 },
    { id: "carry", type: "output", name: "carry", x: 2, y: 1 }
  ], wires: [
    { from: { node: "x", port: "out" }, to: { node: "u", port: "a" } },
    { from: { node: "y", port: "out" }, to: { node: "u", port: "b" } },
    { from: { node: "u", port: "sum" }, to: { node: "sum", port: "in" } },
    { from: { node: "u", port: "carry" }, to: { node: "carry", port: "in" } }
  ]
} };
const halfAdderProject = [halfAdderTop, halfAdder];
const halfAdderBench = [
  "module half_adder_project_tb;",
  "reg x, y; wire sum, carry;",
  "adder_top dut(.x(x), .y(y), .sum(sum), .carry(carry));",
  "initial begin",
  ...[[0, 0], [0, 1], [1, 0], [1, 1]].map(([x, y], index) => `  x=${x}; y=${y}; #1; $display(\"H${index}=%b%b\", sum, carry);`),
  "  $finish;",
  "end",
  "endmodule"
].join("\n");

const invert = {
  id: "child", name: "invert.bp", bp: {
    version: 1, name: "invert",
    nodes: [
      { id: "x", type: "input", name: "x", x: 0, y: 0 },
      { id: "not", type: "not", name: "", x: 100, y: 0 },
      { id: "tap", type: "signal", name: "negated", x: 150, y: 0 },
      { id: "y", type: "output", name: "y", x: 200, y: 0 }
    ],
    wires: [
      { from: { node: "x", port: "out" }, to: { node: "not", port: "in" } },
      { from: { node: "not", port: "out" }, to: { node: "tap", port: "in" } },
      { from: { node: "tap", port: "out" }, to: { node: "y", port: "in" } }
    ]
  }
};
const parent = {
  id: "parent", name: "project_top.bp", bp: {
    version: 1, name: "project_top",
    nodes: [
      { id: "a", type: "input", name: "a", x: 0, y: 0 },
      { id: "u", type: "module", module: "invert", name: "u1", x: 100, y: 0 },
      { id: "u2", type: "module", module: "invert", name: "u2", x: 100, y: 100 },
      { id: "y", type: "output", name: "y", x: 200, y: 0 }
    ],
    wires: [
      { from: { node: "a", port: "out" }, to: { node: "u", port: "x" } },
      { from: { node: "a", port: "out" }, to: { node: "u2", port: "x" } },
      { from: { node: "u", port: "y" }, to: { node: "y", port: "in" } }
    ]
  }
};
const project = [parent, invert];
const projectBench = [
  "module project_tb;",
  "reg a; wire y;",
  "project_top dut(.a(a), .y(y));",
  "initial begin",
  "  a=0; #1; $display(\"P=%b\", y);",
  "  a=1; #1; $display(\"P=%b\", y);",
  "  a=1'bx; #1; $display(\"P=%b\", y);",
  "  $finish;",
  "end",
  "endmodule"
].join("\n");

const latch = {
  id: "latch", name: "latch.bp", bp: {
    version: 1, name: "latch",
    nodes: [
      { id: "d", type: "input", name: "d", x: 0, y: 0 },
      { id: "r", type: "register", name: "", x: 100, y: 0 },
      { id: "q", type: "output", name: "q", x: 200, y: 0 }
    ],
    wires: [
      { from: { node: "d", port: "out" }, to: { node: "r", port: "d" } },
      { from: { node: "r", port: "out" }, to: { node: "q", port: "in" } }
    ]
  }
};
const seqParent = {
  id: "seq-parent", name: "seq_project_top.bp", bp: {
    version: 1, name: "seq_project_top",
    nodes: [
      { id: "d", type: "input", name: "d", x: 0, y: 0 },
      { id: "u", type: "module", module: "latch", name: "u1", x: 100, y: 0 },
      { id: "q", type: "output", name: "q", x: 200, y: 0 }
    ],
    wires: [
      { from: { node: "d", port: "out" }, to: { node: "u", port: "d" } },
      { from: { node: "u", port: "q" }, to: { node: "q", port: "in" } }
    ]
  }
};
const sequentialBench = [
  "module seq_project_tb;",
  "reg d=0, clk=0, reset=0; wire q;",
  "seq_project_top dut(.d(d), .q(q), .clk(clk), .reset(reset));",
  "initial begin",
  "  reset=1; #1; $display(\"Q=%b\", q);",
  "  reset=0; d=1; clk=1; #1; $display(\"Q=%b\", q);",
  "  clk=0; d=0; #1; $display(\"Q=%b\", q);",
  "  $finish;",
  "end",
  "endmodule"
].join("\n");

const vectorModule = { id: "vector-child", name: "invert4.bp", bp: { version: 1, name: "invert4", nodes: [
  { id: "x", type: "input", name: "x", width: 4, x: 0, y: 0 },
  { id: "n", type: "not", width: 4, x: 100, y: 0 },
  { id: "y", type: "output", name: "y", width: 4, x: 200, y: 0 }
], wires: [
  { from: { node: "x", port: "out" }, to: { node: "n", port: "in" } },
  { from: { node: "n", port: "out" }, to: { node: "y", port: "in" } }
] } };
const vectorTop = { id: "vector-parent", name: "vector_top.bp", bp: { version: 1, name: "vector_top", nodes: [
  { id: "a", type: "input", name: "a", width: 4, x: 0, y: 0 },
  { id: "u", type: "module", module: "invert4", name: "u1", x: 100, y: 0 },
  { id: "y", type: "output", name: "y", width: 4, x: 200, y: 0 }
], wires: [
  { from: { node: "a", port: "out" }, to: { node: "u", port: "x" } },
  { from: { node: "u", port: "y" }, to: { node: "y", port: "in" } }
] } };
const vectorProjectBench = [
  "module vector_project_tb;",
  "reg [3:0] a; wire [3:0] y;",
  "vector_top dut(.a(a), .y(y));",
  "initial begin",
  "  a=4'b10x1; #1; $display(\"W=%b\", y);",
  "  a=4'bxxxx; #1; $display(\"W=%b\", y);",
  "  $finish;",
  "end",
  "endmodule"
].join("\n");

const dir = await mkdtemp(join(tmpdir(), "ludus-project-iverilog-"));
try {
  await writeFile(join(dir, "dut.v"), generateProjectVerilog(project, "project_top") + "\n" + generateProjectVerilog([seqParent, latch], "seq_project_top") + "\n" + generateProjectVerilog([vectorTop, vectorModule], "vector_top") + "\n" + generateProjectVerilog(halfAdderProject, "adder_top"));
  await writeFile(join(dir, "tb.v"), projectBench + "\n" + sequentialBench + "\n" + vectorProjectBench + "\n" + halfAdderBench);
  for (const [top, expected, prefix] of [
    ["project_tb", ["1", "0", "x"], "P"],
    ["seq_project_tb", ["0", "1", "1"], "Q"]
  ]) {
    const output = join(dir, top + ".out");
    const compile = spawnSync("iverilog", ["-g2012", "-s", top, "-o", output, join(dir, "dut.v"), join(dir, "tb.v")], { encoding: "utf8" });
    assert.equal(compile.status, 0, compile.stderr || top + " derlenemedi");
    const run = spawnSync("vvp", [output], { encoding: "utf8" });
    assert.equal(run.status, 0, run.stderr || top + " çalıştırılamadı");
    const actual = [...run.stdout.matchAll(new RegExp("^" + prefix + "=([01x])$", "gmi"))].map((match) => match[1].toLowerCase());
    assert.deepEqual(actual, expected, top + " Verilog/simülatör vektörleri uyuşmuyor");
  }
  const vectorCompile = spawnSync("iverilog", ["-g2012", "-s", "vector_project_tb", "-o", join(dir, "vector_project.out"), join(dir, "dut.v"), join(dir, "tb.v")], { encoding: "utf8" });
  assert.equal(vectorCompile.status, 0, vectorCompile.stderr || "vektör .bp projesi derlenemedi");
  const vectorRun = spawnSync("vvp", [join(dir, "vector_project.out")], { encoding: "utf8" });
  assert.equal(vectorRun.status, 0, vectorRun.stderr || "vektör .bp projesi çalıştırılamadı");
  const vectorActual = [...vectorRun.stdout.matchAll(/^W=([01x]+)$/gmi)].map((match) => match[1].toLowerCase());
  assert.deepEqual(vectorActual, ["01x0", "xxxx"], "nested 4-bit module");
  const halfAdderCompile = spawnSync("iverilog", ["-g2012", "-s", "half_adder_project_tb", "-o", join(dir, "half_adder_project.out"), join(dir, "dut.v"), join(dir, "tb.v")], { encoding: "utf8" });
  assert.equal(halfAdderCompile.status, 0, halfAdderCompile.stderr || "modüler yarım toplayıcı derlenemedi");
  const halfAdderRun = spawnSync("vvp", [join(dir, "half_adder_project.out")], { encoding: "utf8" });
  assert.equal(halfAdderRun.status, 0, halfAdderRun.stderr || "modüler yarım toplayıcı çalıştırılamadı");
  const halfAdderVectors = [[0, 0], [0, 1], [1, 0], [1, 1]];
  const halfAdderExpected = halfAdderVectors.map(([x, y]) => evaluateProject(halfAdderProject, "adder_top", { x, y }).outputs);
  assert.deepEqual(halfAdderExpected, [{ sum: 0, carry: 0 }, { sum: 1, carry: 0 }, { sum: 1, carry: 0 }, { sum: 0, carry: 1 }]);
  assert.deepEqual([...halfAdderRun.stdout.matchAll(/^H\d+=([01]{2})$/gmi)].map((match) => match[1]), halfAdderExpected.map(({ sum, carry }) => `${sum}${carry}`), "modüler yarım toplayıcı blueprint/simülasyon/Verilog tutarlılığı");
  console.log("Icarus Verilog: hiyerarşik .bp kombinasyonel, clock/register, vektör ve iki çıkışlı modüler yarım toplayıcı eşleşti.");
} finally {
  await rm(dir, { recursive: true, force: true });
}
