import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

async function dragConnect(page, sourceName, targetName) {
  const source = page.getByRole("button", { name: sourceName, exact: true });
  const target = page.getByRole("button", { name: targetName, exact: true });
  await dragBetween(page, source, target);
}

async function dragBetween(page, source, target) {
  const from = await source.boundingBox(), to = await target.boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 });
  await page.mouse.up();
}

async function touchTap(target) {
  await target.tap();
}

async function touchTapViaCDP(context, page, target) {
  const bounds = await target.boundingBox();
  const session = await context.newCDPSession(page);
  const touch = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2, radiusX: 3, radiusY: 3, force: 1, id: 1 };
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [touch] });
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await session.detach();
}

async function touchDrag(context, page, from, to, steps = 8) {
  const session = await context.newCDPSession(page);
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: from.x, y: from.y, radiusX: 3, radiusY: 3, force: 1, id: 1 }] });
  for (let step = 1; step <= steps; step++) {
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{
        x: from.x + (to.x - from.x) * step / steps,
        y: from.y + (to.y - from.y) * step / steps,
        radiusX: 3,
        radiusY: 3,
        force: 1,
        id: 1
      }]
    });
    await page.waitForTimeout(20);
  }
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await session.detach();
}

async function touchCancelDrag(context, page, from) {
  const session = await context.newCDPSession(page);
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: from.x, y: from.y, radiusX: 3, radiusY: 3, force: 1, id: 1 }] });
  await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: from.x + 12, y: from.y + 12, radiusX: 3, radiusY: 3, force: 1, id: 1 }] });
  await page.waitForTimeout(30);
  await session.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
  await page.waitForTimeout(30);
  await session.detach();
}

test.beforeEach(async ({ page }) => {
  await page.context().route("**/*", (route) => {
    const url = new URL(route.request().url());
    url.pathname = url.pathname.replace(/^\/ludus-circuitus(?=\/|$)/, "") || "/";
    route.continue({ url: url.toString() });
  });
});

test("Devre Atölyesi is a standalone full-screen industrial workspace", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/playground/");
  await expect(page.locator(".cad-app")).toBeVisible();
  await expect(page.locator("nav, footer")).toHaveCount(0);
  await expect(page.locator(".cad-app")).toHaveCSS("height", "900px");
  await expect(page.locator("#verilog-code")).toContainText("assign toplam = n_2;");
  await page.locator(".cad-variable.is-input").nth(0).click();
  await expect(page.locator("#variable-list .cad-variable-value").nth(2)).toHaveText("1");
  await expect(page.locator("#verilog-code")).toContainText("assign tasima = n_3;");
  expect(errors).toEqual([]);
});

test("main blueprint wires render in the SVG viewport and meet their port centers", async ({ page }) => {
  await page.goto("/playground/");
  const svg = page.locator("#wire-layer");
  const bounds = await svg.boundingBox();
  expect(bounds.width).toBeGreaterThan(0);
  expect(bounds.height).toBeGreaterThan(0);
  await expect(svg.locator(".cad-wire")).toHaveCount(6);
  const mismatches = await svg.locator(".cad-wire").evaluateAll((paths) => {
    const world = new DOMMatrixReadOnly(getComputedStyle(document.querySelector("#camera-world")).transform);
    const canvas = document.querySelector("#blueprint-canvas").getBoundingClientRect();
    const screenPoint = (point) => ({ x: canvas.left + world.e + point.x * world.a, y: canvas.top + world.f + point.y * world.d });
    return paths.map((path) => {
      const start = screenPoint(path.getPointAtLength(0)), end = screenPoint(path.getPointAtLength(path.getTotalLength()));
      const fromButton = document.querySelector(`.cad-node[data-id="${path.dataset.fromNode}"] .cad-port[data-port="${path.dataset.fromPort}"][data-direction="output"]`);
      const toButton = document.querySelector(`.cad-node[data-id="${path.dataset.toNode}"] .cad-port[data-port="${path.dataset.toPort}"][data-direction="input"]`);
      if (!fromButton || !toButton) return { missing: [path.dataset.fromNode, path.dataset.fromPort, path.dataset.toNode, path.dataset.toPort] };
      const from = fromButton.getBoundingClientRect(), to = toButton.getBoundingClientRect();
      const distance = (point, rect) => Math.hypot(point.x - rect.left - rect.width / 2, point.y - rect.top - rect.height / 2);
      return Math.max(distance(start, from), distance(end, to));
    });
  });
  expect(mismatches.every((distance) => distance < 0.75), JSON.stringify(mismatches)).toBe(true);
});

test("simulates and renders at the 500-block blueprint boundary", async ({ page }) => {
  const nodes = [{ id: "in", type: "input", name: "a", x: 0, y: 0 }], wires = [];
  let source = "in";
  for (let index = 0; index < 498; index++) {
    const id = `n${index}`;
    nodes.push({ id, type: "not", name: "", x: (index + 1) * 20, y: 0 });
    wires.push({ from: { node: source, port: "out" }, to: { node: id, port: "in" } });
    source = id;
  }
  nodes.push({ id: "out", type: "output", name: "y", x: 9980, y: 0 });
  wires.push({ from: { node: source, port: "out" }, to: { node: "out", port: "in" } });
  await page.addInitScript((documents) => {
    localStorage.setItem("ludus-circuitus-documents-v1", JSON.stringify(documents));
    localStorage.setItem("ludus-circuitus-active-document-v1", "top");
  }, [{ id: "top", name: "top.bp", bp: { version: 1, name: "top", nodes, wires } }]);
  await page.goto("/playground/");
  await expect(page.locator("#node-layer .cad-node")).toHaveCount(500);
  await expect(page.locator("#wire-layer .cad-wire")).toHaveCount(499);
  await expect(page.locator(".node-output .cad-node-value")).toHaveText("0");
  await page.locator("#variable-list .cad-variable.is-input").click();
  await expect(page.locator(".node-output .cad-node-value")).toHaveText("1");
});

test("blueprint blocks support keyboard selection, grid movement, and deletion", async ({ page }) => {
  await page.goto("/playground/");
  const input = page.locator(".node-input").first();
  const initialX = await input.evaluate((card) => Number.parseInt(card.style.left, 10));
  await input.focus();
  await expect(input).toHaveCSS("outline-width", "2px");
  await input.press("Enter");
  await expect(page.locator(".node-input.is-selected")).toHaveCount(1);
  await expect(page.locator(".node-input.is-selected")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  const moved = page.locator(".node-input.is-selected");
  await expect(moved).toBeFocused();
  expect(await moved.evaluate((card) => Number.parseInt(card.style.left, 10))).toBe(initialX + 20);
  await page.keyboard.press("Delete");
  await expect(page.locator(".node-input")).toHaveCount(1);
  const remaining = page.locator(".node-input");
  await remaining.focus();
  await remaining.press("Space");
  await expect(page.locator(".node-input.is-selected")).toBeFocused();
});

test("keeps the full-screen workbench usable at narrow viewport widths", async ({ page }) => {
  await page.goto("/playground/");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const hasPageOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(hasPageOverflow, `unexpected page overflow at ${width}px`).toBe(false);
  }
});

test("mobile block shelf starts collapsed and exposes its accessible block controls", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/playground/");
  const toggle = page.getByRole("button", { name: "Blokları göster" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator('[data-add="nand"]')).toBeHidden();
  const canvasTop = (await page.locator("#blueprint-canvas").boundingBox()).y;
  expect(canvasTop).toBeLessThan(380);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.setViewportSize({ width: 390, height: 844 });
  await toggle.click();
  await expect(page.getByRole("button", { name: "Blokları gizle" })).toHaveAttribute("aria-expanded", "true");
  const nand = page.locator('[data-add="nand"]');
  await expect(nand).toBeVisible();
  await expect(nand).toHaveAttribute("draggable", "true");
  await nand.click();
  await expect(page.locator(".node-nand")).toHaveCount(1);
});

test("mobile touch can place toolbar blocks, keep tap-to-add, connect ports, and snap nodes", async ({ browser }) => {
  const baseURL = test.info().project.use.baseURL;
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const pageErrors = [];
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    url.pathname = url.pathname.replace(/^\/ludus-circuitus(?=\/|$)/, "") || "/";
    route.continue({ url: url.toString() });
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));
  try {
    await page.goto("/playground/");
    await expect(page.locator(".cad-app")).toBeVisible();
    expect(await page.evaluate(() => navigator.maxTouchPoints > 0)).toBe(true);
    await touchTap(page.getByRole("button", { name: "Yeni BP" }));

    await page.evaluate(() => window.scrollTo(0, Math.max(0, document.querySelector("#blueprint-canvas").getBoundingClientRect().top - 100)));
    const source = page.locator(".node-input .cad-port[data-direction='output']").first();
    const target = page.locator(".node-output .cad-port[data-direction='input']").first();
    const sourceBounds = await source.boundingBox(), targetBounds = await target.boundingBox();
    await touchDrag(context, page,
      { x: sourceBounds.x + sourceBounds.width / 2, y: sourceBounds.y + sourceBounds.height / 2 },
      { x: targetBounds.x + targetBounds.width / 2, y: targetBounds.y + targetBounds.height / 2 });
    await expect(page.locator("#wire-layer .cad-wire")).toHaveCount(1);
    await expect(page.locator("#graph-status")).toHaveText("Tüm girişler bağlı · Blueprint geçerli");
    await expect(page.locator("#verilog-code")).toContainText("assign cikis = giris;");

    const input = page.locator("#variable-list .cad-variable.is-input").first();
    await input.scrollIntoViewIfNeeded();
    await input.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#variable-list .cad-variable-value").last()).toHaveText("1");

    await page.evaluate(() => window.scrollTo(0, 0));
    await touchTap(page.locator("#shelf-toggle"));
    const andTool = page.locator('[data-add="and"]'), symbol = andTool.locator(".cad-tool-symbol");
    const toolBounds = await symbol.boundingBox(), canvasBounds = await page.locator("#blueprint-canvas").boundingBox();
    const start = { x: toolBounds.x + toolBounds.width / 2, y: toolBounds.y + toolBounds.height / 2 };
    const drop = { x: canvasBounds.x + canvasBounds.width * 0.55, y: Math.min(840, canvasBounds.y + 90) };
    expect(drop.y).toBeGreaterThanOrEqual(canvasBounds.y);
    expect(drop.y).toBeLessThan(844);
    await touchCancelDrag(context, page, start);
    await expect(page.locator(".cad-touch-drag-preview")).toHaveCount(0);
    await expect(page.locator(".node-and")).toHaveCount(0);

    await touchTap(page.locator('[data-add="xor"]'));
    await expect(page.locator(".node-xor")).toHaveCount(1);
    await expect(page.locator('[data-add="xor"]')).toHaveAttribute("aria-description", "Tıklayarak veya dokunarak ekle; mobilde simgesinden sürükleyerek tuvale yerleştir.");
    await touchDrag(context, page, start, drop, 10);
    await expect(page.locator(".node-and")).toHaveCount(1);
    await touchTap(page.locator('[data-add="or"]'));
    await expect(page.locator(".node-or")).toHaveCount(1);
    await touchTapViaCDP(context, page, page.locator('[data-add="or"]'));
    await expect(page.locator(".node-or")).toHaveCount(2);
    await touchTap(page.locator('[data-add="nand"]'));
    await expect(page.locator(".node-nand")).toHaveCount(1);
    await page.locator('[data-add="or"]').focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".node-or")).toHaveCount(3);
    const placed = await page.locator(".node-and").evaluate((node) => ({ left: parseInt(node.style.left, 10), top: parseInt(node.style.top, 10) }));
    expect(Math.abs(placed.left % 20)).toBe(0);
    expect(Math.abs(placed.top % 20)).toBe(0);

    await page.evaluate(() => window.scrollTo(0, Math.max(0, document.querySelector("#blueprint-canvas").getBoundingClientRect().top - 100)));
    const gate = page.locator(".node-and"), gateBounds = await gate.boundingBox();
    await touchDrag(context, page,
      { x: gateBounds.x + gateBounds.width / 2, y: gateBounds.y + gateBounds.height / 2 },
      { x: gateBounds.x + gateBounds.width / 2 + 31, y: gateBounds.y + gateBounds.height / 2 + 29 });
    const moved = await gate.evaluate((node) => ({ left: parseInt(node.style.left, 10), top: parseInt(node.style.top, 10) }));
    expect(Math.abs(moved.left % 20)).toBe(0);
    expect(Math.abs(moved.top % 20)).toBe(0);
    await expect(page.locator("#wire-layer .cad-wire")).toHaveCount(1);

    const registerLabel = page.locator('[data-add="register"] span').first();
    await registerLabel.scrollIntoViewIfNeeded();
    const beforeScroll = await page.evaluate(() => ({ page: window.scrollY, tools: document.querySelector(".cad-tools").scrollTop }));
    const labelBounds = await registerLabel.boundingBox();
    await touchDrag(context, page,
      { x: labelBounds.x + labelBounds.width / 2, y: labelBounds.y + labelBounds.height / 2 },
      { x: labelBounds.x + labelBounds.width / 2, y: labelBounds.y + labelBounds.height / 2 - 70 });
    const afterScroll = await page.evaluate(() => ({ page: window.scrollY, tools: document.querySelector(".cad-tools").scrollTop }));
    expect(afterScroll.page > beforeScroll.page || afterScroll.tools > beforeScroll.tools).toBe(true);
    expect(pageErrors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("ignores a malformed saved blueprint and keeps the starter circuit usable", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ludus-circuitus-documents-v1", JSON.stringify([
    { id: "corrupt", name: "corrupt.bp", bp: { version: 1, name: "corrupt", nodes: null, wires: [] } }
  ])));
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/playground/");
  await expect(page.locator(".cad-app")).toBeVisible();
  await expect(page.locator("#file-name")).toHaveText("top.bp");
  await expect(page.locator("#verilog-code")).toContainText("assign toplam =");
  await expect(page.locator("#sim-status")).toContainText("Yerel blueprint verisi okunamadı");
  expect(errors).toEqual([]);
});

test("builds a connection, saves locally, reloads and exports a .bp file", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await dragConnect(page, "giris out çıkışı", "cikis in girişi");
  await expect(page.locator("#sim-status")).toHaveText("Bağlantı eklendi.");
  await expect(page.locator("#verilog-code")).toContainText("assign cikis = giris;");
  await page.getByRole("button", { name: "Kaydet" }).click();
  await page.reload();
  await page.getByRole("tab", { name: "devre2.bp" }).click();
  await expect(page.locator("#verilog-code")).toContainText("assign cikis = giris;");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Dışa aktar" }).click();
  expect((await download).suggestedFilename()).toBe("devre2.bp");
});

test("does not announce a local save when localStorage writes fail", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException("blocked", "QuotaExceededError"); };
  });
  await page.goto("/playground/");
  await page.evaluate(() => {
    window.__saveAnnouncements = [];
    new MutationObserver(() => window.__saveAnnouncements.push(document.querySelector("#sim-status").textContent))
      .observe(document.querySelector("#sim-status"), { childList: true, characterData: true, subtree: true });
  });
  await page.getByRole("button", { name: "Kaydet" }).click();
  await expect(page.locator("#sim-status")).toHaveText("Blueprint bu cihazda kaydedilemedi.");
  expect(await page.evaluate(() => window.__saveAnnouncements)).not.toContain("Blueprint bu cihazda kaydedildi.");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await page.getByRole("tab", { name: "top.bp" }).click();
  await expect(page.locator("#file-name")).toHaveText("top.bp");
  await expect(page.locator("#save-state")).toContainText("Yerel kayıt kullanılamıyor");
});

test("keeps the selected blueprint tab after reload and falls back from a stale saved ID", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await dragConnect(page, "giris out çıkışı", "cikis in girişi");
  await expect(page.locator("#file-name")).toHaveText("devre2.bp");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("ludus-circuitus-documents-v1")).find((doc) => doc.name === "devre2.bp")?.id === localStorage.getItem("ludus-circuitus-active-document-v1"))).toBe(true);
  await page.reload();
  await expect(page.locator("#file-name")).toHaveText("devre2.bp");
  await page.evaluate(() => localStorage.setItem("ludus-circuitus-active-document-v1", "removed-document"));
  await page.reload();
  await expect(page.locator("#file-name")).toHaveText("top.bp");
  await expect(page.getByRole("tab", { name: "top.bp" })).toHaveAttribute("aria-selected", "true");
});

test("loads saved blueprints when reading the active tab ID fails", async ({ page }) => {
  await page.addInitScript(() => {
    const getItem = Storage.prototype.getItem;
    localStorage.setItem("ludus-circuitus-documents-v1", JSON.stringify([
      { id: "top-id", name: "top.bp", bp: { version: 1, name: "top", nodes: [{ id: "top-in", type: "input", name: "giris", x: 80, y: 100 }, { id: "top-out", type: "output", name: "cikis", x: 300, y: 100 }], wires: [{ from: { node: "top-in", port: "out" }, to: { node: "top-out", port: "in" } }] } },
      { id: "second-id", name: "second.bp", bp: { version: 1, name: "second", nodes: [{ id: "second-in", type: "input", name: "giris", x: 80, y: 100 }, { id: "second-out", type: "output", name: "cikis", x: 300, y: 100 }], wires: [{ from: { node: "second-in", port: "out" }, to: { node: "second-out", port: "in" } }] } }
    ]));
    localStorage.setItem("ludus-circuitus-active-document-v1", "second-id");
    Storage.prototype.getItem = function (key) {
      if (key === "ludus-circuitus-active-document-v1") throw new DOMException("blocked", "SecurityError");
      return getItem.call(this, key);
    };
  });
  await page.goto("/playground/");
  await expect(page.locator("#file-name")).toHaveText("top.bp");
  await expect(page.getByRole("tab")).toHaveCount(2);
});

test("undoing Yeni BP restores the previously active tab without recording tab switches", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await page.getByRole("tab", { name: "devre2.bp" }).click();
  await expect(page.locator(".cad-document-tab.is-active")).toHaveText("devre2.bp");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await expect(page.locator(".cad-document-tab.is-active")).toHaveText("devre4.bp");
  await page.locator("#undo-bp").click();
  await expect(page.getByRole("tab", { name: "devre4.bp" })).toHaveCount(0);
  await expect(page.locator(".cad-document-tab.is-active")).toHaveText("devre2.bp");
});

test("BP tabs keep focus on click and support wrapping arrow-key navigation", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await page.getByRole("button", { name: "Yeni BP" }).click();

  const topTab = page.getByRole("tab", { name: "top.bp" });
  const secondTab = page.getByRole("tab", { name: "devre2.bp" });
  const thirdTab = page.getByRole("tab", { name: "devre3.bp" });
  const tabList = page.getByRole("tablist", { name: "Açık blueprint dosyaları" });
  await expect(tabList.getByRole("tab")).toHaveCount(3);
  await expect(tabList.getByRole("button", { name: /dosyasını kapat/ })).toHaveCount(0);
  for (const name of ["top.bp", "devre2.bp", "devre3.bp"]) {
    const tab = page.getByRole("tab", { name, exact: true });
    const close = page.getByRole("button", { name: `${name} dosyasını kapat` });
    const tabBox = await tab.boundingBox();
    const closeBox = await close.boundingBox();
    expect(Math.abs(tabBox.x + tabBox.width - (closeBox.x + closeBox.width))).toBeLessThanOrEqual(2);
    expect(Math.abs(tabBox.y + tabBox.height / 2 - (closeBox.y + closeBox.height / 2))).toBeLessThanOrEqual(2);
  }
  await topTab.click();
  await expect(topTab).toBeFocused();
  await expect(topTab).toHaveAttribute("aria-selected", "true");
  await expect(topTab).toHaveJSProperty("tabIndex", 0);
  await expect(secondTab).toHaveJSProperty("tabIndex", -1);

  await topTab.press("ArrowRight");
  await expect(secondTab).toBeFocused();
  await expect(secondTab).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#file-name")).toHaveText("devre2.bp");

  await secondTab.press("ArrowRight");
  await expect(thirdTab).toBeFocused();
  await expect(page.locator("#file-name")).toHaveText("devre3.bp");
  await thirdTab.press("ArrowRight");
  await expect(topTab).toBeFocused();
  await expect(topTab).toHaveAttribute("aria-selected", "true");
  await topTab.press("ArrowLeft");
  await expect(thirdTab).toBeFocused();
  await expect(page.locator("#file-name")).toHaveText("devre3.bp");
});
test("closing a BP returns focus to the selected tab and cancel keeps the close control focused", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Yeni BP" }).click();

  const topTab = page.getByRole("tab", { name: "top.bp" });
  const secondTab = page.getByRole("tab", { name: "devre2.bp" });
  const secondClose = page.getByRole("button", { name: "devre2.bp dosyasını kapat" });
  await secondClose.focus();
  page.once("dialog", (dialog) => dialog.dismiss());
  await secondClose.press("Enter");
  await expect(secondClose).toBeFocused();
  await expect(secondTab).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());
  await secondClose.focus();
  await secondClose.press("Enter");
  await expect(secondTab).toHaveCount(0);
  await expect(topTab).toHaveAttribute("aria-selected", "true");
  await expect(topTab).toBeFocused();

  await page.getByRole("button", { name: "Yeni BP" }).click();
  await topTab.click();
  const inactiveClose = page.getByRole("button", { name: "devre2.bp dosyasını kapat" });
  page.once("dialog", (dialog) => dialog.accept());
  await inactiveClose.focus();
  await inactiveClose.press("Enter");
  await expect(page.getByRole("tab", { name: "devre2.bp" })).toHaveCount(0);
  await expect(topTab).toHaveAttribute("aria-selected", "true");
  await expect(topTab).toBeFocused();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await page.getByRole("button", { name: "Yeni BP" }).click();
  page.once("dialog", (dialog) => dialog.accept("devre3_uzun_mobil_ornek"));
  await page.getByRole("tab", { name: "devre3.bp" }).dblclick();
  const thirdTab = page.getByRole("tab", { name: "devre3_uzun_mobil_ornek.bp" });
  const strip = page.locator("#document-tabs");
  await strip.evaluate((element) => { element.scrollLeft = element.scrollWidth; });
  await expect.poll(() => strip.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  const thirdClose = page.getByRole("button", { name: "devre3_uzun_mobil_ornek.bp dosyasını kapat" });
  const tabBox = await thirdTab.boundingBox();
  const closeBox = await thirdClose.boundingBox();
  expect(Math.abs(tabBox.x + tabBox.width - (closeBox.x + closeBox.width))).toBeLessThanOrEqual(2);
  expect(Math.abs(tabBox.y + tabBox.height / 2 - (closeBox.y + closeBox.height / 2))).toBeLessThanOrEqual(2);
  await expect(thirdClose).toBeInViewport();

  page.once("dialog", (dialog) => dialog.accept());
  await thirdClose.focus();
  await thirdClose.press("Enter");
  await expect(thirdTab).toHaveCount(0);
  await expect(topTab).toHaveAttribute("aria-selected", "true");
  await expect(topTab).toBeFocused();
  await expect(topTab).toBeInViewport();
});
test("undo and redo restore cable edits and keep the result after reload", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await dragConnect(page, "giris out çıkışı", "cikis in girişi");
  await expect(page.locator("#wire-layer .cad-wire:not(.wire-pending)")).toHaveCount(1);

  await page.keyboard.press("Control+z");
  await expect(page.locator("#wire-layer .cad-wire:not(.wire-pending)")).toHaveCount(0);
  await expect(page.locator("#verilog-code")).not.toContainText("assign cikis = giris;");
  await expect(page.getByRole("button", { name: "Geri alınan değişikliği yinele" })).toBeEnabled();

  await page.getByRole("button", { name: "Geri alınan değişikliği yinele" }).click();
  await expect(page.locator("#wire-layer .cad-wire:not(.wire-pending)")).toHaveCount(1);
  await expect(page.locator("#verilog-code")).toContainText("assign cikis = giris;");

  const inputNode = page.locator(".node-input");
  const originalX = await inputNode.evaluate((node) => Number.parseInt(node.style.left, 10));
  await inputNode.focus();
  await inputNode.press("Enter");
  await page.keyboard.press("ArrowRight");
  await expect(inputNode).toHaveCSS("left", `${originalX + 20}px`);
  await page.keyboard.press("Control+z");
  await expect(page.locator(".node-input")).toHaveCSS("left", `${originalX}px`);
  await page.keyboard.press("Control+Shift+z");
  await expect(page.locator(".node-input")).toHaveCSS("left", `${originalX + 20}px`);

  page.once("dialog", (dialog) => dialog.accept("devre2_duzenli"));
  await page.getByRole("tab", { name: "devre2.bp" }).dblclick();
  await expect(page.getByRole("button", { name: "Geri alınan değişikliği yinele" })).toBeDisabled();
  await page.getByRole("button", { name: "Kaydet" }).click();
  await page.reload();
  await page.getByRole("tab", { name: "devre2_duzenli.bp" }).click();
  await expect(page.locator("#wire-layer .cad-wire:not(.wire-pending)")).toHaveCount(1);
  await expect(page.locator("#file-name")).toHaveText("devre2_duzenli.bp");
});

test("drag-to-connect rejects a vector width mismatch without mutating the blueprint and opens the matching help page", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await page.locator(".node-input").click();
  await page.getByLabel("GİRİŞ bit genişliği").selectOption("8");
  await page.locator('[data-add="not"]').click();
  await dragConnect(page, "giris out çıkışı", "NOT in girişi");
  await expect(page.locator("#wire-layer .cad-wire:not(.wire-pending)")).toHaveCount(0);
  await expect(page.locator("#console-panel")).toHaveClass(/is-open/);
  const codeLink = page.getByRole("link", { name: /VL0001:/ });
  await expect(codeLink).toContainText("VL0001");
  const popup = page.waitForEvent("popup");
  await codeLink.click();
  const docs = await popup;
  await expect(docs.locator("h1")).toContainText("VL0001");
  await expect(docs.locator("article")).toContainText("NOT bloğu için giriş ve NOT genişliğini 8 bit yap");
});

test("console diagnoses reversed, occupied and cyclic connections without damaging valid wires", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await page.locator('[data-add="and"]').click();
  const gate = page.locator(".node-and");
  const andA = gate.locator('.cad-port[data-direction="input"][data-port="a"]');
  const outputInput = page.locator(".node-output .cad-port");
  await dragBetween(page, andA, outputInput);
  await expect(page.getByRole("link", { name: /VL1001:/ })).toBeVisible();
  await expect(page.locator("#wire-layer .cad-wire:not(.wire-pending)")).toHaveCount(0);

  await dragBetween(page, page.locator(".node-input .cad-port.port-output"), andA);
  await page.locator('[data-add="constant"]').click();
  const constantOutput = page.locator(".node-constant .cad-port.port-output");
  await dragBetween(page, constantOutput, andA);
  await expect(page.getByRole("link", { name: /VL1002:/ })).toBeVisible();
  await expect(page.locator("#wire-layer .cad-wire:not(.wire-pending)")).toHaveCount(1);

  await dragBetween(page, gate.locator('.cad-port[data-direction="output"]'), gate.locator('.cad-port[data-direction="input"][data-port="b"]'));
  await expect(page.getByRole("link", { name: /VL1004:/ })).toBeVisible();
  await expect(page.locator("#wire-layer .cad-wire:not(.wire-pending)")).toHaveCount(1);
});

test("dragging to blank space cancels the cable and keyboard users can connect ports with Enter", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  const source = page.getByRole("button", { name: "giris out çıkışı" });
  const bounds = await source.boundingBox();
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  const canvas = await page.locator("#blueprint-canvas").boundingBox();
  await page.mouse.move(canvas.x + canvas.width / 2, canvas.y + canvas.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator("#wire-layer .cad-wire:not(.wire-pending)")).toHaveCount(0);
  await expect(page.locator("#sim-status")).toContainText("boş alana bırakıldı");
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await page.mouse.move(canvas.x + canvas.width / 2, canvas.y + canvas.height / 2, { steps: 3 });
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(page.locator("#wire-layer .cad-wire:not(.wire-pending)")).toHaveCount(0);
  await source.focus();
  await source.press("Enter");
  const target = page.getByRole("button", { name: "cikis in girişi" });
  await target.focus();
  await target.press("Enter");
  await expect(page.locator("#wire-layer .cad-wire:not(.wire-pending)")).toHaveCount(1);
  await expect(target).toBeFocused();
  await expect(page.locator("#verilog-code")).toContainText("assign cikis = giris;");
});

test("keyboard input changes keep focus and announce the updated outputs", async ({ page }) => {
  await page.goto("/playground/");
  const input = page.locator("#variable-list .cad-variable.is-input").first();
  await input.focus();
  await input.press("Enter");
  await expect(input).toBeFocused();
  await expect(input).toContainText("1");
  await expect(page.locator("#sim-status")).toHaveText("Giriş a: 1. Çıkışlar: toplam: 1, tasima: 0.");
});

test("keeps the console out of the way while drafting and reports incomplete circuits when simulation is requested", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await expect(page.locator("#console-panel")).not.toHaveClass(/is-open/);
  await page.getByRole("button", { name: "Sinyal görselleştirmesini başlat" }).click();
  await expect(page.locator("#console-panel")).toHaveClass(/is-open/);
  await expect(page.getByRole("link", { name: /VL1003:/ })).toBeVisible();
  await expect(page.locator("#sim-status")).toContainText("Her blok girişi bir sinyale bağlı olmalı");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("link", { name: /VL1003:/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("exports a .bp file from the mobile workbench", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/playground/");
  const exportButton = page.getByRole("button", { name: "Dışa aktar" });
  await expect(exportButton).toBeVisible();
  const download = page.waitForEvent("download");
  await exportButton.click();
  expect((await download).suggestedFilename()).toBe("top.bp");
});

test("adds, names, simulates and exports a named intermediate signal", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  page.on("dialog", (dialog) => dialog.accept("ara_deger"));
  await page.locator('[data-add="signal"]').click();
  await page.locator(".node-signal .cad-node-name").dblclick();
  await dragConnect(page, "giris out çıkışı", "ara_deger in girişi");
  await dragConnect(page, "ara_deger out çıkışı", "cikis in girişi");
  await expect(page.locator("#verilog-code")).toContainText("wire ara_deger;");
  await expect(page.locator("#verilog-code")).toContainText("assign ara_deger = giris;");
  await expect(page.locator("#variable-list .cad-variable-name")).toHaveText(["giris", "cikis", "ara_deger"]);
  await page.locator(".cad-variable.is-input").click();
  await expect(page.locator("#variable-list .cad-variable-value").nth(2)).toHaveText("1");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Dışa aktar" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("devre2.bp");
});

test("play, pause and stop animate only the right signal view without changing inputs or clock", async ({ page }) => {
  await page.goto("/playground/");
  await page.locator(".cad-variable.is-input").first().click();
  await page.getByRole("button", { name: "Sinyal görselleştirmesini başlat" }).click();
  await expect(page.locator("#signal-view")).toHaveClass(/is-playing/);
  await expect(page.locator("#signal-view .cad-mini-wire").first()).toHaveCSS("animation-name", "cad-signal-flow");
  await expect(page.locator("#variable-list .cad-variable-value").first()).toHaveText("1");
  await expect(page.locator("#tick-count")).toHaveText("000");
  await page.getByRole("button", { name: "Sinyal görselleştirmesini duraklat" }).click();
  await expect(page.locator("#signal-view")).toHaveClass(/is-paused/);
  await expect(page.locator("#signal-view .cad-mini-wire").first()).toHaveCSS("animation-play-state", "paused");
  await page.getByRole("button", { name: "Sinyal görselleştirmesini durdur" }).click();
  await expect(page.locator("#signal-view")).not.toHaveClass(/is-playing|is-paused/);
  await expect(page.locator("#tick-count")).toHaveText("000");
  await expect(page.locator("#variable-list .cad-variable-value").first()).toHaveText("1");
  await expect(page.locator("#step-sim")).toBeDisabled();
});

test("clocked registers change only on a manual tick; reset stays separate from visualization stop", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await page.locator('[data-add="register"]').click();
  await dragConnect(page, "giris out çıkışı", "YAZMAÇ d girişi");
  await dragConnect(page, "YAZMAÇ out çıkışı", "cikis in girişi");
  await expect(page.locator("#verilog-code")).toContainText("always @(posedge clk or posedge reset)");
  await page.locator(".cad-variable.is-input").click();
  await page.getByRole("button", { name: "Sinyal görselleştirmesini başlat" }).click();
  await expect(page.locator("#variable-list .cad-variable").nth(1).locator(".cad-variable-value")).toHaveText("X");
  await expect(page.locator("#tick-count")).toHaveText("000");
  await page.getByRole("button", { name: "Sinyal görselleştirmesini durdur" }).click();
  await expect(page.locator("#variable-list .cad-variable").nth(1).locator(".cad-variable-value")).toHaveText("X");
  await page.getByRole("button", { name: "Bir tik ilerle" }).click();
  await expect(page.locator("#variable-list .cad-variable").nth(1).locator(".cad-variable-value")).toHaveText("1");
  await expect(page.locator("#tick-count")).toHaveText("001");
  await page.getByRole("button", { name: "Yazmaçları sıfırla" }).click();
  await expect(page.locator("#sim-status")).toContainText("Yazmaç değerleri sıfırlandı");
});

test("register lesson import keeps the prior blueprint and demonstrates reset, hold and clock edges", async ({ page }) => {
  await page.goto("/playground/");
  await expect(page.getByRole("tab", { name: "top.bp" })).toBeVisible();
  await expect(page.locator("#verilog-code")).toContainText("assign toplam = n_2;");

  await page.getByRole("button", { name: "Yeni BP" }).click();
  await expect(page.locator("#file-name")).toHaveText("devre2.bp");
  const fixture = await readFile(new URL("../../assets/examples/one-bit-register.bp", import.meta.url));
  await page.locator("#import-file").setInputFiles({ name: "one-bit-register.bp", mimeType: "application/json", buffer: fixture });

  await expect(page.locator("#file-name")).toHaveText("one-bit-register.bp");
  await expect(page.getByRole("tab", { name: "top.bp" })).toBeVisible();
  await expect(page.locator("#document-tabs .cad-tab-wrap")).toHaveCount(2);
  await expect(page.locator("#verilog-code")).toContainText("always @(posedge clk or posedge reset)");

  const input = page.locator("#variable-list .cad-variable.is-input");
  const inputValue = input.locator(".cad-variable-value");
  const outputs = page.locator("#variable-list .cad-variable:not(.is-input) .cad-variable-value");
  const outputValue = outputs.nth(0);
  const registerValue = outputs.nth(1);
  await expect(inputValue).toHaveText("0");
  await expect(outputValue).toHaveText("X");
  await expect(registerValue).toHaveText("X");

  await page.getByRole("button", { name: "Yazmaçları sıfırla" }).click();
  await expect(outputValue).toHaveText("0");
  await expect(registerValue).toHaveText("0");
  await input.click();
  await expect(inputValue).toHaveText("1");
  await expect(outputValue).toHaveText("0");
  await page.getByRole("button", { name: "Bir tik ilerle" }).click();
  await expect(outputValue).toHaveText("1");
  await expect(registerValue).toHaveText("1");
  await expect(page.locator("#tick-count")).toHaveText("001");

  await input.click();
  await expect(inputValue).toHaveText("0");
  await expect(outputValue).toHaveText("1");
  await expect(registerValue).toHaveText("1");
  await page.getByRole("button", { name: "Bir tik ilerle" }).click();
  await expect(outputValue).toHaveText("0");
  await expect(registerValue).toHaveText("0");
  await expect(page.locator("#tick-count")).toHaveText("002");

  await page.getByRole("tab", { name: "top.bp" }).click();
  await expect(page.locator("#verilog-code")).toContainText("assign toplam = n_2;");
});

test("composes open .bp files through named module ports and keeps the project after reload", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await dragConnect(page, "giris out çıkışı", "cikis in girişi");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await page.locator("#module-tools").getByRole("button", { name: "devre2" }).click();
  await dragConnect(page, "giris out çıkışı", "devre2_1 giris girişi");
  await dragConnect(page, "devre2_1 cikis çıkışı", "cikis in girişi");
  await expect(page.locator("#verilog-code")).toContainText("assign cikis = giris;");
  await expect(page.locator("#graph-status")).toContainText("Blueprint geçerli");
  await page.reload();
  await page.getByRole("tab", { name: "devre3.bp" }).click();
  await expect(page.locator("#verilog-code")).toContainText("assign cikis = giris;");
  await expect(page.locator("#module-tools").getByRole("button", { name: "devre2" })).toBeVisible();
});

test("renaming a blueprint updates module references and deleting it removes dependent blocks safely", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await dragConnect(page, "giris out çıkışı", "cikis in girişi");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  page.on("dialog", (dialog) => dialog.accept("yardimci"));
  await page.getByRole("tab", { name: "devre2.bp" }).dblclick();
  await expect(page.locator("#file-name")).toHaveText("yardimci.bp");
  await page.getByRole("tab", { name: "devre3.bp" }).click();
  await expect(page.locator("#module-tools").getByRole("button", { name: "yardimci" })).toBeVisible();
  await page.locator("#module-tools").getByRole("button", { name: "yardimci" }).click();
  await expect(page.locator(".node-module")).toHaveCount(1);
  await dragConnect(page, "giris out çıkışı", "yardimci_1 giris girişi");
  await dragConnect(page, "yardimci_1 cikis çıkışı", "cikis in girişi");
  await expect(page.locator("#verilog-code")).toContainText("module devre3");
  page.removeAllListeners("dialog");
  page.on("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "yardimci.bp dosyasını kapat" }).click();
  await expect(page.locator(".node-module")).toHaveCount(0);
  await expect(page.locator("#document-tabs .cad-tab-wrap")).toHaveCount(2);
});

test("1–32-bit inputs display decimal and binary while Verilog keeps the selected width", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  const input = page.locator(".node-input").first();
  await input.click();
  await input.getByRole("combobox").selectOption("8");
  await page.locator(".node-output").first().click();
  await page.locator(".node-output").first().getByRole("combobox").selectOption("8");
  await dragConnect(page, "giris out çıkışı", "cikis in girişi");
  await expect(page.locator("#graph-status")).toContainText("Blueprint geçerli");
  await expect(page.locator("#verilog-code")).toContainText("input wire [7:0] giris");
  page.on("dialog", (dialog) => dialog.accept("173"));
  await page.locator(".cad-variable.is-input").click();
  await expect(page.locator(".cad-variable.is-input .cad-variable-value")).toHaveText("173 · 10101101");
  await expect(page.locator("#variable-list .cad-variable-value").nth(1)).toHaveText("173 · 10101101");
});

test("imports a blueprint safely and reports malformed files", async ({ page }) => {
  await page.goto("/playground/");
  const blueprint = {
    version: 1, name: "aktarilan",
    nodes: [
      { id: "i", type: "input", name: "giris", x: 50, y: 100 },
      { id: "o", type: "output", name: "cikis", x: 700, y: 100 }
    ],
    wires: [{ from: { node: "i", port: "out" }, to: { node: "o", port: "in" } }]
  };
  await page.locator("#import-file").setInputFiles({ name: "aktarilan.bp", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(blueprint)) });
  await expect(page.locator("#file-name")).toHaveText("aktarilan.bp");
  await expect(page.locator("#verilog-code")).toContainText("assign cikis = giris;");
  await page.locator("#import-file").setInputFiles({ name: "aktarilan.bp", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(blueprint).padEnd(1024 * 1024)) });
  await expect(page.locator("#sim-status")).toHaveText("Blueprint açıldı.");
  await page.locator("#import-file").setInputFiles({ name: "bozuk.bp", mimeType: "application/json", buffer: Buffer.from("{bad json") });
  await expect(page.locator("#sim-status")).toContainText("Dosya açılamadı");
  await page.locator("#import-file").setInputFiles({ name: "buyuk.bp", mimeType: "application/json", buffer: Buffer.alloc(1024 * 1024 + 1) });
  await expect(page.locator("#sim-status")).toHaveText("Blueprint dosyası 1 MB sınırını aşıyor.");
  await expect(page.locator("#file-name")).toHaveText("aktarilan.bp");
  await expect(page.locator("#verilog-code")).toContainText("assign cikis = giris;");
});

test("moves a block on the blueprint grid and updates the signal view", async ({ page }) => {
  await page.goto("/playground/");
  const card = page.locator('.cad-node[data-id="a"]');
  const before = await card.getAttribute("style");
  const box = await card.locator(".cad-node-head").boundingBox();
  await page.mouse.move(box.x + 15, box.y + 15);
  await page.mouse.down();
  await page.mouse.move(box.x + 95, box.y + 50, { steps: 5 });
  await page.mouse.up();
  const after = await card.getAttribute("style");
  expect(after).not.toBe(before);
});

test("shows concise help beside every block and opens its docs in a new tab", async ({ page }) => {
  await page.goto("/playground/");
  const blocks = [
    ["Giriş", /#giris-cikis/, "Seçilen bit genişliğinde onluk giriş değeri verir."],
    ["Çıkış", /#giris-cikis/, "Bir mantık yolunun ürettiği 0, 1 veya X değerini gösterir."],
    ["AND", /#mantik-kapilari/, "Yalnızca iki girişi de 1 olduğunda 1 üretir."],
    ["NAND", /#mantik-kapilari/, "AND sonucunu tersine çevirir."],
    ["OR", /#mantik-kapilari/, "Girişlerinden en az biri 1 ise 1 üretir."],
    ["NOR", /#mantik-kapilari/, "OR sonucunu tersine çevirir."],
    ["XOR", /#mantik-kapilari/, "İki girişi farklıysa 1 üretir."],
    ["XNOR", /#mantik-kapilari/, "XOR sonucunu tersine çevirir; girişler aynıysa 1 üretir."],
    ["NOT", /#mantik-kapilari/, "Girişteki 0'ı 1'e, 1'i 0'a çevirir."],
    ["Sabit", /#sabit/, "Devrede değişmeyen onluk bir değeri seçilen bit genişliğinde üretir."],
    ["Seçici", /#secici/, "Bir bitlik seçim girişiyle iki veri yolundan birini çıkışa geçirir."],
    ["Ara sinyal", /#ara-sinyal/, "Bir mantık yoluna ad verir; değerini değişkenler panelinde canlı izle."],
    ["Yazmaç", /#yazmac/, "D girişini bir yükselen clock kenarında saklar ve Q çıkışında tutar."]
  ];
  for (const [name, destination, summary] of blocks) {
    const help = page.getByRole("link", { name: `${name} bloğu yardımı, yeni sekmede`, exact: true });
    await expect(help).toHaveAttribute("target", "_blank");
    await expect(help).toHaveAttribute("href", new RegExp(`docs/bloklar/${destination.source}`));
    await help.hover();
    await expect(help.getByRole("tooltip")).toBeVisible();
    await expect(help.getByRole("tooltip")).toHaveText(summary);
  }

  const help = page.getByRole("link", { name: "AND bloğu yardımı, yeni sekmede", exact: true });
  const popupPromise = page.waitForEvent("popup");
  await help.click();
  const popup = await popupPromise;
  await expect(popup).toHaveURL(/docs\/bloklar\/#mantik-kapilari/);
  await expect(popup.getByRole("heading", { name: "Bloklar", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Yeni BP" }).click();
  await page.getByRole("tab", { name: "top.bp" }).click();
  const moduleHelp = page.getByRole("link", { name: "devre2 modül yardımı, yeni sekmede", exact: true });
  await expect(moduleHelp).toHaveAttribute("target", "_blank");
  await expect(moduleHelp).toHaveAttribute("href", /docs\/bloklar\/#bp-modulleri/);
  await moduleHelp.hover();
  await expect(moduleHelp.getByRole("tooltip")).toHaveText("Bu blueprint'i giriş ve çıkış portlarıyla tek blok olarak kullanır.");
});

test("canvas wheel zoom keeps the pointer fixed and right-click search adds a snapped block", async ({ page }) => {
  await page.goto("/playground/");
  const canvas = page.locator("#blueprint-canvas"), box = await canvas.boundingBox();
  const px = box.x + 20, py = box.y + 20;
  const worldAtPointer = () => page.evaluate(({ px, py }) => {
    const matrix = new DOMMatrixReadOnly(getComputedStyle(document.querySelector("#camera-world")).transform);
    const rect = document.querySelector("#blueprint-canvas").getBoundingClientRect();
    return [(px - rect.left - matrix.e) / matrix.a, (py - rect.top - matrix.f) / matrix.d];
  }, { px, py });
  const before = await worldAtPointer();
  await page.mouse.move(px, py);
  await page.mouse.wheel(0, -160);
  const after = await worldAtPointer();
  expect(Math.abs(after[0] - before[0])).toBeLessThan(0.2);
  expect(Math.abs(after[1] - before[1])).toBeLessThan(0.2);
  await page.mouse.click(px, py, { button: "right" });
  const search = page.getByRole("combobox", { name: "Blok ara ve ekle" });
  await expect(search).toBeFocused();
  await search.fill("MUX");
  await expect(page.locator("#node-options [role='option']")).toContainText("SEÇİCİ");
  await search.fill("NAND");
  await search.press("Enter");
  await expect(page.locator(".node-nand")).toHaveCount(1);
  const position = await page.locator(".node-nand").evaluate((node) => ({ x: parseFloat(node.style.left), y: parseFloat(node.style.top) }));
  expect(Math.abs(position.x % 20)).toBe(0);
  expect(Math.abs(position.y % 20)).toBe(0);
  await page.mouse.click(px, py, { button: "right" });
  await expect(search).toBeVisible();
  await search.press("Escape");
  await expect(search).toBeHidden();
  await expect(canvas).toBeFocused();
  await page.mouse.click(px, py, { button: "right" });
  await page.locator(".cad-canvas-topline").click();
  await expect(search).toBeHidden();
});

test("selection box selects nodes and right-drag pans the canvas", async ({ page }) => {
  await page.goto("/playground/");
  const canvas = await page.locator("#blueprint-canvas").boundingBox();
  const nodes = await page.locator(".cad-node").evaluateAll((items) => items.slice(0, 2).map((item) => {
    const box = item.getBoundingClientRect(); return { left: box.left, right: box.right, top: box.top, bottom: box.bottom };
  }));
  const left = Math.min(...nodes.map((box) => box.left)) - 5, top = Math.min(...nodes.map((box) => box.top)) - 5;
  const right = Math.max(...nodes.map((box) => box.right)) + 5, bottom = Math.max(...nodes.map((box) => box.bottom)) + 5;
  await page.mouse.move(left, top); await page.mouse.down(); await page.mouse.move(right, bottom, { steps: 5 }); await page.mouse.up();
  await expect(page.locator(".cad-node.is-selected")).toHaveCount(2);
  const before = await page.locator("#camera-world").evaluate((node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).e);
  await page.mouse.move(canvas.x + canvas.width - 20, canvas.y + canvas.height - 20);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(canvas.x + canvas.width - 80, canvas.y + canvas.height - 60, { steps: 4 });
  await page.mouse.up({ button: "right" });
  const after = await page.locator("#camera-world").evaluate((node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).e);
  expect(after - before).toBeCloseTo(-60, 0);
});

test("block tools can be dragged onto the canvas and grid snapping remains enabled", async ({ page }) => {
  await page.goto("/playground/");
  await page.locator('[data-add="nand"]').dragTo(page.locator("#blueprint-canvas"), { targetPosition: { x: 220, y: 180 } });
  await expect(page.locator(".node-nand")).toHaveCount(1);
  const position = await page.locator(".node-nand").getAttribute("style");
  expect(position).toMatch(/left: -?\d+px; top: -?\d+px/);
});

test("space-drag pans the blueprint camera without moving blocks", async ({ page }) => {
  await page.goto("/playground/");
  const card = page.locator('.cad-node[data-id="a"]');
  const blockBefore = await card.getAttribute("style");
  const cameraBefore = await page.locator("#camera-world").evaluate((node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).e);
  const box = await page.locator("#blueprint-canvas").boundingBox();
  await page.keyboard.down("Space");
  await page.mouse.move(box.x + 30, box.y + 30);
  await page.mouse.down();
  await page.mouse.move(box.x + 95, box.y + 75, { steps: 4 });
  await page.mouse.up();
  await page.keyboard.up("Space");
  const cameraAfter = await page.locator("#camera-world").evaluate((node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).e);
  expect(cameraAfter - cameraBefore).toBeCloseTo(65, 0);
  await expect(card).toHaveAttribute("style", blockBefore);
});

test("fit keeps every sample block legible and inside the mobile canvas", async ({ page }) => {
  await page.goto("/playground/");
  await page.setViewportSize({ width: 390, height: 844 });
  const canvas = await page.locator("#blueprint-canvas").boundingBox();
  await expect(page.locator("#zoom-level")).toHaveText(/^(5[8-9]|[6-9]\d|100)%$/);
  for (const node of await page.locator(".cad-node").all()) {
    const box = await node.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(canvas.x - 1);
    expect(box.y).toBeGreaterThanOrEqual(canvas.y - 1);
    expect(box.x + box.width).toBeLessThanOrEqual(canvas.x + canvas.width + 1);
    expect(box.y + box.height).toBeLessThanOrEqual(canvas.y + canvas.height + 1);
  }
  const labelScale = await page.locator(".cad-node-name").first().evaluate((node) => {
    const world = new DOMMatrixReadOnly(getComputedStyle(document.querySelector("#camera-world")).transform);
    return parseFloat(getComputedStyle(node).fontSize) * world.a;
  });
  expect(labelScale).toBeGreaterThanOrEqual(8.9);
  expect(labelScale).toBeLessThanOrEqual(9.1);
});

