import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { createProjectState, evaluateProject, generateProjectVerilog, resetProject, tickProject } from "../assets/js/project.mjs";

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
const registeredVector = { id: "registered-vector", name: "registered-vector.bp", bp: { version: 1, name: "registered_vector", nodes: [
  { id: "data", type: "input", name: "data", width: 4, x: 0, y: 0 },
  { id: "mask", type: "constant", value: "1010", width: 4, x: 0, y: 60 },
  { id: "xor", type: "xor", width: 4, x: 100, y: 0 },
  { id: "register", type: "register", width: 4, x: 200, y: 0 },
  { id: "q", type: "output", name: "q", width: 4, x: 300, y: 0 }
], wires: [
  { from: { node: "data", port: "out" }, to: { node: "xor", port: "a" } },
  { from: { node: "mask", port: "out" }, to: { node: "xor", port: "b" } },
  { from: { node: "xor", port: "out" }, to: { node: "register", port: "d" } },
  { from: { node: "register", port: "out" }, to: { node: "q", port: "in" } }
] } };
const registeredVectorTop = { id: "registered-vector-top", name: "registered-vector-top.bp", bp: { version: 1, name: "registered_vector_top", nodes: [
  { id: "a", type: "input", name: "a", width: 4, x: 0, y: 0 },
  { id: "b", type: "input", name: "b", width: 4, x: 0, y: 60 },
  { id: "left", type: "module", module: "registered_vector", name: "left", x: 100, y: 0 },
  { id: "right", type: "module", module: "registered_vector", name: "right", x: 100, y: 60 },
  { id: "qa", type: "output", name: "qa", width: 4, x: 200, y: 0 },
  { id: "qb", type: "output", name: "qb", width: 4, x: 200, y: 60 }
], wires: [
  { from: { node: "a", port: "out" }, to: { node: "left", port: "data" } },
  { from: { node: "b", port: "out" }, to: { node: "right", port: "data" } },
  { from: { node: "left", port: "q" }, to: { node: "qa", port: "in" } },
  { from: { node: "right", port: "q" }, to: { node: "qb", port: "in" } }
] } };
const registeredVectorProject = [registeredVectorTop, registeredVector];
const registeredVectorBench = [
  "module registered_vector_project_tb;",
  "reg [3:0] a=0, b=0; reg clk=0, reset=0; wire [3:0] qa, qb;",
  "registered_vector_top dut(.a(a), .b(b), .qa(qa), .qb(qb), .clk(clk), .reset(reset));",
  "initial begin",
  "  #1; $display(\"I=%b|%b\", qa, qb);",
  "  reset=1; #1; $display(\"R=%b|%b\", qa, qb); reset=0;",
  "  a=4'b1011; b=4'b0101; clk=1; #1; $display(\"P=%b|%b\", qa, qb);",
  "  a=4'b0011; b=4'b1000; #1; $display(\"H=%b|%b\", qa, qb); clk=0; #1; $display(\"F=%b|%b\", qa, qb);",
  "  a=4'b0000; b=4'b1111; clk=1; #1; $display(\"N=%b|%b\", qa, qb);",
  "  reset=1; #1; $display(\"A=%b|%b\", qa, qb); reset=0; #1; $display(\"D=%b|%b\", qa, qb);",
  "  a=4'b10x1; b=4'bx010; clk=0; #1; clk=1; #1; $display(\"X=%b|%b\", qa, qb);",
  "  $finish;",
  "end",
  "endmodule"
].join("\n");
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
  await writeFile(join(dir, "dut.v"), generateProjectVerilog(project, "project_top") + "\n" + generateProjectVerilog([seqParent, latch], "seq_project_top") + "\n" + generateProjectVerilog([vectorTop, vectorModule], "vector_top") + "\n" + generateProjectVerilog(halfAdderProject, "adder_top") + "\n" + generateProjectVerilog(registeredVectorProject, "registered_vector_top"));
  await writeFile(join(dir, "tb.v"), projectBench + "\n" + sequentialBench + "\n" + vectorProjectBench + "\n" + halfAdderBench + "\n" + registeredVectorBench);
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
  const vectorRegisterCompile = spawnSync("iverilog", ["-g2012", "-s", "registered_vector_project_tb", "-o", join(dir, "vector-register.out"), join(dir, "dut.v"), join(dir, "tb.v")], { encoding: "utf8" });
  assert.equal(vectorRegisterCompile.status, 0, vectorRegisterCompile.stderr || "hiyerarşik vektör yazmaç projesi derlenemedi");
  const vectorRegisterRun = spawnSync("vvp", [join(dir, "vector-register.out")], { encoding: "utf8" });
  assert.equal(vectorRegisterRun.status, 0, vectorRegisterRun.stderr || "hiyerarşik vektör yazmaç projesi çalıştırılamadı");
  let registers = createProjectState(registeredVectorProject, "registered_vector_top");
  const inputsByStep = {
    I: { a: "0000", b: "0000" }, R: { a: "0000", b: "0000" },
    P: { a: "1011", b: "0101" }, H: { a: "0011", b: "1000" }, F: { a: "0011", b: "1000" },
    N: { a: "0000", b: "1111" }, A: { a: "0000", b: "1111" }, D: { a: "0000", b: "1111" }, X: { a: "10X1", b: "X010" }
  };
  const expectedRows = [];
  const captureProjectStep = (step) => {
    const outputs = evaluateProject(registeredVectorProject, "registered_vector_top", inputsByStep[step], registers).outputs;
    expectedRows.push(`${step}=${outputs.qa.toLowerCase()}|${outputs.qb.toLowerCase()}`);
  };
  captureProjectStep("I");
  registers = resetProject(registeredVectorProject, "registered_vector_top"); captureProjectStep("R");
  registers = tickProject(registeredVectorProject, "registered_vector_top", inputsByStep.P, registers); captureProjectStep("P");
  captureProjectStep("H"); captureProjectStep("F");
  registers = tickProject(registeredVectorProject, "registered_vector_top", inputsByStep.N, registers); captureProjectStep("N");
  registers = resetProject(registeredVectorProject, "registered_vector_top"); captureProjectStep("A"); captureProjectStep("D");
  registers = tickProject(registeredVectorProject, "registered_vector_top", inputsByStep.X, registers); captureProjectStep("X");
  const actualRows = [...vectorRegisterRun.stdout.matchAll(/^([IRPHFNADX])=([01x]+\|[01x]+)$/gmi)].map(([, step, values]) => `${step.toUpperCase()}=${values.toLowerCase()}`);
  assert.deepEqual(actualRows, expectedRows, "two independent nested 4-bit register instances: project evaluator/Verilog state trace");
  console.log("Icarus Verilog: hiyerarşik .bp kombinasyonel, clock/register, vektör, modüler yarım toplayıcı ve iki modül içi 4-bit yazmaç izleri eşleşti.");
} finally {
  await rm(dir, { recursive: true, force: true });
}
