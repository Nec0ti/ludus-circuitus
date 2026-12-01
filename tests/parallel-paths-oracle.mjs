import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const source = await readFile(new URL("../research/examples/01_parallel_paths.v", import.meta.url), "utf8");
const vectors = Array.from({ length: 8 }, (_, index) => [index >> 2 & 1, index >> 1 & 1, index & 1]);
const expected = vectors.map(([a, b, c]) => {
  const left = a & b;
  const right = b | c;
  return `${left}${right}${left ^ right}`;
});
const testbench = `module parallel_paths_tb;
reg a, b, c;
wire left_path, right_path, combined;
parallel_paths dut(.a(a), .b(b), .c(c), .left_path(left_path), .right_path(right_path), .combined(combined));
task check(input reg ai, input reg bi, input reg ci);
begin a=ai; b=bi; c=ci; #1; $display("P=%b%b%b", left_path, right_path, combined); end
endtask
initial begin
${vectors.map(([a, b, c]) => `  check(${a}, ${b}, ${c});`).join("\n")}
  $finish;
end
endmodule
`;

const directory = await mkdtemp(join(tmpdir(), "ludus-parallel-example-"));
try {
  const sourcePath = join(directory, "example.v");
  const benchPath = join(directory, "tb.v");
  const outputPath = join(directory, "sim.out");
  await writeFile(sourcePath, source);
  await writeFile(benchPath, testbench);
  const compile = spawnSync("iverilog", ["-g2012", "-s", "parallel_paths_tb", "-o", outputPath, sourcePath, benchPath], { encoding: "utf8" });
  assert.equal(compile.status, 0, compile.stderr || "paralel yollar Verilog örneği derlenemedi");
  const run = spawnSync("vvp", [outputPath], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr || "paralel yollar oracle'ı çalıştırılamadı");
  const actual = [...run.stdout.matchAll(/^P=([01]{3})$/gm)].map((match) => match[1]);
  assert.deepEqual(actual, expected, "01_parallel_paths.v: all eight input combinations (left, right, dependent output)");
  console.log(`Icarus verified ${actual.length} vectors: shared-input AND/OR branches and their dependent XOR output.`);
} finally {
  await rm(directory, { recursive: true, force: true });
}
