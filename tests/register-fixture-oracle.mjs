import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { createState, evaluate, generateVerilog, reset, tick, X } from "../assets/js/engine.mjs";

const blueprint = JSON.parse(await readFile(new URL("../assets/examples/one-bit-register.bp", import.meta.url), "utf8"));
const initial = createState(blueprint);
const resetState = reset(blueprint);
const afterFirstTick = tick(blueprint, { D: 1 }, resetState);
const afterSecondTick = tick(blueprint, { D: 0 }, afterFirstTick);
const expected = [
  ["I", evaluate(blueprint, { D: 0 }, initial).outputs.Q],
  ["Z", evaluate(blueprint, { D: 0 }, resetState).outputs.Q],
  ["H", evaluate(blueprint, { D: 1 }, resetState).outputs.Q],
  ["T", evaluate(blueprint, { D: 1 }, afterFirstTick).outputs.Q],
  ["K", evaluate(blueprint, { D: 0 }, afterFirstTick).outputs.Q],
  ["N", evaluate(blueprint, { D: 0 }, afterSecondTick).outputs.Q]
].map(([step, value]) => [step, value === X ? "x" : String(value).toLowerCase()]);

const testbench = `module register_fixture_tb;
reg d=0, clk=0, reset=0;
wire q;
${blueprint.name} dut(.D(d), .Q(q), .clk(clk), .reset(reset));
initial begin
  #1; $display("I=%b", q);
  reset=1; #1; $display("Z=%b", q); reset=0;
  d=1; #1; $display("H=%b", q);
  clk=1; #1; $display("T=%b", q); clk=0;
  d=0; #1; $display("K=%b", q);
  clk=1; #1; $display("N=%b", q);
  $finish;
end
endmodule
`;

const directory = await mkdtemp(join(tmpdir(), "ludus-register-fixture-"));
try {
  const sourcePath = join(directory, "dut.v");
  const benchPath = join(directory, "tb.v");
  const outputPath = join(directory, "sim.out");
  await writeFile(sourcePath, generateVerilog(blueprint));
  await writeFile(benchPath, testbench);
  const compile = spawnSync("iverilog", ["-g2012", "-s", "register_fixture_tb", "-o", outputPath, sourcePath, benchPath], { encoding: "utf8", timeout: 15000 });
  if (compile.error) throw new Error(`Icarus iverilog is required for this oracle: ${compile.error.message}`);
  assert.equal(compile.status, 0, compile.stderr || "one-bit-register.bp Verilog derlenemedi");
  const run = spawnSync("vvp", [outputPath], { encoding: "utf8", timeout: 15000 });
  if (run.error) throw new Error(`Icarus vvp is required for this oracle: ${run.error.message}`);
  assert.equal(run.status, 0, run.stderr || "one-bit-register.bp oracle'ı çalıştırılamadı");
  const actual = [...run.stdout.matchAll(/^([IZHTKN])=([01x]+)$/gm)].map(([, step, value]) => [step, value.toLowerCase()]);
  assert.deepEqual(actual, expected, "one-bit-register.bp: X, reset, pre-edge hold, tick, hold, next tick");
  console.log(`Icarus verified one-bit-register.bp: ${actual.map(([step, value]) => `${step}=${value}`).join(" ")}`);
} finally {
  await rm(directory, { recursive: true, force: true });
}
