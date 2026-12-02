import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { createServer } from "node:net";
import { cpus, platform, release, totalmem, arch } from "node:os";
import { chromium } from "@playwright/test";

const portServer = createServer();
await new Promise((resolve, reject) => {
  portServer.once("error", reject);
  portServer.listen(0, "127.0.0.1", resolve);
});
const { port } = portServer.address();
await new Promise((resolve) => portServer.close(resolve));

const siteServer = spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", "_site"], { stdio: "ignore" });
let browser;

try {
  const origin = `http://127.0.0.1:${port}`;
  let ready = false;
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      const response = await fetch(`${origin}/`);
      if (response.ok) { ready = true; break; }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  assert(ready, "Jekyll _site sunucusu başlatılamadı; önce npm run build:css ve bundle exec jekyll build çalıştır.");

  browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    url.pathname = url.pathname.replace(/^\/ludus-circuitus(?=\/|$)/, "") || "/";
    route.continue({ url: url.toString() });
  });
  await page.goto(`${origin}/ludus-circuitus/`);

  const results = [];
  for (const blockCount of [50, 250, 500]) {
    const nodes = [{ id: "in", type: "input", name: "a", x: 0, y: 0 }];
    const wires = [];
    let source = "in";
    for (let index = 0; index < blockCount - 2; index++) {
      const id = `n${index}`;
      nodes.push({ id, type: "not", name: "", x: (index + 1) * 20, y: 0 });
      wires.push({ from: { node: source, port: "out" }, to: { node: id, port: "in" } });
      source = id;
    }
    nodes.push({ id: "out", type: "output", name: "y", x: (blockCount - 1) * 20, y: 0 });
    wires.push({ from: { node: source, port: "out" }, to: { node: "out", port: "in" } });
    await page.evaluate((documents) => {
      localStorage.setItem("ludus-circuitus-documents-v1", JSON.stringify(documents));
      localStorage.setItem("ludus-circuitus-active-document-v1", "top");
    }, [{ id: "top", name: "top.bp", bp: { version: 1, name: "top", nodes, wires } }]);
    await page.goto(`${origin}/ludus-circuitus/playground/`);
    await page.waitForFunction((expected) => document.querySelectorAll("#node-layer .cad-node").length === expected, blockCount);
    assert.equal(await page.locator("#wire-layer .cad-wire").count(), blockCount - 1);
    assert.equal(await page.locator(".node-output .cad-node-value").innerText(), "0");

    const samples = [];
    for (let index = 0; index < 13; index++) {
      const sample = await page.evaluate(async () => {
        const before = document.querySelector("#variable-list .cad-variable.is-input .cad-variable-value").textContent.trim();
        const start = performance.now();
        document.querySelector("#variable-list .cad-variable.is-input").click();
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
        return {
          elapsedMs: Number((performance.now() - start).toFixed(2)),
          before,
          input: document.querySelector("#variable-list .cad-variable.is-input .cad-variable-value").textContent.trim(),
          output: document.querySelector(".node-output .cad-node-value").textContent.trim()
        };
      });
      assert.equal(sample.input, sample.before === "0" ? "1" : "0", `${blockCount} blok devrede giriş değeri 0/1 arasında değişmedi`);
      assert.equal(sample.output, sample.input, `${blockCount} blok devrede giriş/çıkış eşleşmedi`);
      if (index >= 3) samples.push(sample.elapsedMs);
    }
    results.push({ blocks: blockCount, wires: blockCount - 1, warmupCount: 3, samplesMs: samples });
  }

  assert.deepEqual(pageErrors, [], "Tarayıcıda beklenmeyen pageerror oluştu");
  const sort = (values) => [...values].sort((a, b) => a - b);
  for (const result of results) {
    const ordered = sort(result.samplesMs);
    result.medianMs = Number(((ordered[4] + ordered[5]) / 2).toFixed(2));
    result.maxMs = ordered.at(-1);
  }

  process.stdout.write(`${JSON.stringify({
    benchmark: "playground-input-to-two-animation-frames",
    capturedAt: new Date().toISOString(),
    gitCommit: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
    method: "Her zincirde 1 giriş, N-2 NOT, 1 çıkış vardır. Sayfa içinden .click() çağrılır; click işleyicisi ve iki requestAnimationFrame tamamlanana kadar performance.now() ölçülür. Üç warm-up ardından on ham örnek alınır. Süre eşiği yoktur.",
    host: { platform: platform(), release: release(), arch: arch(), cpu: cpus()[0]?.model, logicalCpuCount: cpus().length, totalMemoryBytes: totalmem(), node: process.version },
    browser: { name: "Chromium", version: browser.version(), headless: true, viewport: { width: 1440, height: 1000 } },
    results
  }, null, 2)}\n`);
} finally {
  await browser?.close();
  siteServer.kill("SIGTERM");
}
