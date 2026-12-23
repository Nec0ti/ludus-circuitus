import { test, expect } from "@playwright/test";
import { quizForms } from "../../assets/js/quiz-data.mjs";

const keysOf = (value) => Object.keys(value).sort();

function assertBlueprintShape(bp, expectedName) {
  expect(keysOf(bp)).toEqual(["name", "nodes", "version", "wires"]);
  expect(bp.version).toBe(1);
  expect(typeof bp.name).toBe("string");
  expect(bp.name).toBe(expectedName);
  expect(Array.isArray(bp.nodes)).toBe(true);
  expect(Array.isArray(bp.wires)).toBe(true);
  expect(bp.nodes).toHaveLength(bp.name === "top" ? 6 : 2);
  expect(bp.wires).toHaveLength(bp.name === "top" ? 6 : 0);
  const ordinaryNodeTypes = new Set([
    "input",
    "output",
    "and",
    "nand",
    "or",
    "nor",
    "xor",
    "xnor",
    "not",
    "signal",
    "register",
    "mux",
  ]);
  const starterNodeIds = new Set([
    "a",
    "b",
    "sum",
    "carry",
    "out_sum",
    "out_carry",
  ]);
  for (const node of bp.nodes) {
    expect(typeof node.id).toBe("string");
    if (bp.name === "top") expect(starterNodeIds.has(node.id)).toBe(true);
    else
      expect(node.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
      );
    expect(typeof node.type).toBe("string");
    expect(typeof node.name).toBe("string");
    expect(Number.isFinite(node.x)).toBe(true);
    expect(Number.isFinite(node.y)).toBe(true);
    expect(
      ordinaryNodeTypes.has(node.type) ||
        node.type === "constant" ||
        node.type === "module",
    ).toBe(true);
    const allowedKeys = [
      "id",
      "name",
      "type",
      "x",
      "y",
      ...(node.width === undefined ? [] : ["width"]),
    ];
    if (node.type === "constant") {
      expect(Object.hasOwn(node, "value")).toBe(true);
      allowedKeys.push("value");
    } else expect(Object.hasOwn(node, "value")).toBe(false);
    if (node.type === "module") {
      expect(Object.hasOwn(node, "module")).toBe(true);
      allowedKeys.push("module");
    } else expect(Object.hasOwn(node, "module")).toBe(false);
    expect(keysOf(node)).toEqual(allowedKeys.sort());
    if (node.width !== undefined)
      expect(
        Number.isInteger(node.width) && node.width >= 1 && node.width <= 32,
      ).toBe(true);
    if (node.type === "constant") {
      const width = node.width ?? 1;
      if (width === 1) expect([0, 1, "X"].includes(node.value)).toBe(true);
      else expect(node.value).toMatch(new RegExp(`^[01X]{${width}}$`));
    }
    if (node.type === "module") expect(typeof node.module).toBe("string");
  }
  const nodeIds = new Set(bp.nodes.map(({ id }) => id));
  expect(nodeIds.size).toBe(bp.nodes.length);
  for (const wire of bp.wires) {
    expect(keysOf(wire)).toEqual(["from", "to"]);
    for (const port of [wire.from, wire.to]) {
      expect(keysOf(port)).toEqual(["node", "port"]);
      expect(typeof port.node).toBe("string");
      expect(nodeIds.has(port.node)).toBe(true);
      expect(typeof port.port).toBe("string");
    }
  }
}

test("quiz results stay in page memory while the workbench saves only local blueprints", async ({
  page,
  context,
}, testInfo) => {
  const appOrigin = new URL(testInfo.project.use.baseURL).origin;
  const requests = [],
    prohibited = [],
    eventSourceAttempts = [],
    webSocketAttempts = [];
  const allowedStaticPaths = new Set([
    "/quiz/",
    "/playground/",
    "/assets/css/site.css",
    "/assets/favicon.svg",
    "/assets/js/quiz.mjs",
    "/assets/js/quiz-data.mjs",
    "/assets/js/playground.mjs",
    "/assets/js/engine.mjs",
    "/assets/js/project.mjs",
    "/assets/js/errors.mjs",
    "/assets/js/diagnosis.mjs",
    "/assets/js/diagnosis-ui.mjs",
  ]);
  await context.route("**/*", (route) => {
    const request = route.request(),
      url = new URL(request.url());
    const path = url.pathname.replace(/^\/ludus-circuitus(?=\/|$)/, "") || "/";
    const entry = {
      origin: url.origin,
      method: request.method(),
      path,
      query: url.search,
      body: request.postData(),
      type: request.resourceType(),
    };
    requests.push(entry);
    if (entry.type === "eventsource") eventSourceAttempts.push(entry);
    if (
      entry.origin !== appOrigin ||
      entry.method !== "GET" ||
      entry.query ||
      entry.body ||
      entry.type === "eventsource" ||
      !allowedStaticPaths.has(path)
    ) {
      prohibited.push(entry);
      return route.abort();
    }
    url.pathname = path;
    route.continue({ url: url.toString() });
  });
  await context.routeWebSocket(
    () => true,
    async (route) => {
      const attempt = { transport: "websocket", url: route.url() };
      webSocketAttempts.push(attempt);
      prohibited.push(attempt);
      await route.close({ code: 1008, reason: "blocked by privacy test" });
    },
  );

  await page.goto("/quiz/");
  expect(
    await page
      .locator("#quiz-form input")
      .evaluateAll((inputs) => inputs.every((input) => input.type === "radio")),
  ).toBe(true);
  await expect(
    page.locator(
      "#quiz-form input:not([type=radio]), #quiz-form textarea, #quiz-form select",
    ),
  ).toHaveCount(0);
  for (const question of quizForms.A)
    await page
      .locator(
        `#quiz-questions input[name="${question.id}"][value="${question.answer}"]`,
      )
      .check();
  await page.getByRole("button", { name: "Yanıtlarımı değerlendir" }).click();
  await expect(page.locator("#quiz-results .quiz-score")).toHaveText(
    "8/8 doğru · 100/100",
  );
  expect(
    await page.evaluate(() => ({
      local: localStorage.length,
      session: sessionStorage.length,
      cookie: document.cookie,
    })),
  ).toEqual({ local: 0, session: 0, cookie: "" });
  expect(await context.cookies()).toEqual([]);
  expect(
    await page.evaluate(async () =>
      (await indexedDB.databases()).map(({ name }) => name),
    ),
  ).toEqual([]);

  await page.reload();
  await expect(page.locator("#quiz-results")).toBeHidden();
  await expect(page.locator("#quiz-questions input:checked")).toHaveCount(0);
  expect(
    await page.evaluate(() => [localStorage.length, sessionStorage.length]),
  ).toEqual([0, 0]);

  await page.goto("/playground/");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await expect(page.locator("#file-name")).toHaveText("devre2.bp");
  const local = await page.evaluate(() =>
    Object.fromEntries(
      Object.keys(localStorage).map((key) => [key, localStorage.getItem(key)]),
    ),
  );
  expect(Object.keys(local).sort()).toEqual([
    "ludus-circuitus-active-document-v1",
    "ludus-circuitus-documents-v1",
  ]);
  const savedDocuments = JSON.parse(local["ludus-circuitus-documents-v1"]);
  expect(savedDocuments.map(({ name }) => name).sort()).toEqual([
    "devre2.bp",
    "top.bp",
  ]);
  for (const document of savedDocuments) {
    expect(keysOf(document)).toEqual(["bp", "id", "name"]);
    expect(document.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
    expect(typeof document.name).toBe("string");
    assertBlueprintShape(document.bp, document.name.replace(/\.bp$/, ""));
  }
  expect(savedDocuments.find(({ name }) => name === "devre2.bp").id).toBe(
    local["ludus-circuitus-active-document-v1"],
  );
  expect(
    await page.evaluate(async () =>
      (await indexedDB.databases()).map(({ name }) => name),
    ),
  ).toEqual([]);
  expect(
    await page.evaluate(() => [sessionStorage.length, document.cookie]),
  ).toEqual([0, ""]);

  await page.getByRole("button", { name: "Teşhis" }).click();
  await page.getByRole("button", { name: "Yeni teşhis başlat" }).click();
  for (
    let probe = 0;
    probe < 4 &&
    (await page.getByRole("button", { name: "Devreyi ölç" }).isEnabled());
    probe++
  ) {
    await page.getByRole("button", { name: "Devreyi ölç" }).click();
  }
  await expect(page.locator("#fault-observations article")).not.toHaveCount(0);
  expect(
    await page.evaluate(() =>
      Object.fromEntries(
        Object.keys(localStorage).map((key) => [
          key,
          localStorage.getItem(key),
        ]),
      ),
    ),
  ).toEqual(local);
  expect(
    await page.evaluate(() => [sessionStorage.length, document.cookie]),
  ).toEqual([0, ""]);
  expect(await context.cookies()).toEqual([]);
  expect(
    await page.evaluate(async () =>
      (await indexedDB.databases()).map(({ name }) => name),
    ),
  ).toEqual([]);

  expect(await context.cookies()).toEqual([]);
  expect(prohibited).toEqual([]);
  expect(eventSourceAttempts).toEqual([]);
  expect(webSocketAttempts).toEqual([]);
  expect(requests.some(({ type }) => type === "fetch" || type === "xhr")).toBe(
    false,
  );

  const eventSourceBlocked = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const source = new EventSource("/quiz/");
        const timeout = setTimeout(() => {
          source.close();
          resolve(false);
        }, 3000);
        source.onerror = () => {
          clearTimeout(timeout);
          source.close();
          resolve(true);
        };
      }),
  );
  expect(eventSourceBlocked).toBe(true);
  expect(eventSourceAttempts).toHaveLength(1);
  expect(eventSourceAttempts[0]).toMatchObject({
    type: "eventsource",
    path: "/quiz/",
  });

  const webSocketResult = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const socket = new WebSocket("wss://example.invalid/privacy-probe");
        socket.addEventListener("close", (event) =>
          resolve({ state: "closed", code: event.code }),
        );
        socket.addEventListener("error", () => resolve({ state: "error" }));
        setTimeout(() => resolve({ state: "timeout" }), 3000);
      }),
  );
  expect(webSocketResult.state).not.toBe("timeout");
  expect(webSocketAttempts).toHaveLength(1);
  expect(webSocketAttempts[0].url).toBe("wss://example.invalid/privacy-probe");
  expect(prohibited).toHaveLength(2);
});
