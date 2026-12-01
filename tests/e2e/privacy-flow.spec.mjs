import { test, expect } from "@playwright/test";
import { quizForms } from "../../assets/js/quiz-data.mjs";

test("quiz results stay in page memory while the workbench saves only local blueprints", async ({ page, context }, testInfo) => {
  const appOrigin = new URL(testInfo.project.use.baseURL).origin;
  const requests = [], prohibited = [];
  const allowedStaticPaths = new Set([
    "/quiz/", "/playground/",
    "/assets/css/site.css", "/assets/favicon.svg",
    "/assets/js/quiz.mjs", "/assets/js/quiz-data.mjs",
    "/assets/js/playground.mjs", "/assets/js/engine.mjs",
    "/assets/js/project.mjs", "/assets/js/errors.mjs",
  ]);
  await context.route("**/*", (route) => {
    const request = route.request(), url = new URL(request.url());
    const path = url.pathname.replace(/^\/ludus-circuitus(?=\/|$)/, "") || "/";
    const entry = { origin: url.origin, method: request.method(), path, query: url.search, body: request.postData(), type: request.resourceType() };
    requests.push(entry);
    if (entry.origin !== appOrigin || entry.method !== "GET" || entry.query || entry.body || !allowedStaticPaths.has(path)) {
      prohibited.push(entry);
      return route.abort();
    }
    url.pathname = path;
    route.continue({ url: url.toString() });
  });

  await page.goto("/quiz/");
  expect(await page.locator("#quiz-form input").evaluateAll((inputs) => inputs.every((input) => input.type === "radio"))).toBe(true);
  await expect(page.locator("#quiz-form input:not([type=radio]), #quiz-form textarea, #quiz-form select")).toHaveCount(0);
  for (const question of quizForms.A) await page.locator(`#quiz-questions input[name="${question.id}"][value="${question.answer}"]`).check();
  await page.getByRole("button", { name: "Yanıtlarımı değerlendir" }).click();
  await expect(page.locator("#quiz-results .quiz-score")).toHaveText("8/8 doğru · 100/100");
  expect(await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length, cookie: document.cookie }))).toEqual({ local: 0, session: 0, cookie: "" });
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(async () => (await indexedDB.databases()).map(({ name }) => name))).toEqual([]);

  await page.reload();
  await expect(page.locator("#quiz-results")).toBeHidden();
  await expect(page.locator("#quiz-questions input:checked")).toHaveCount(0);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);

  await page.goto("/playground/");
  await page.getByRole("button", { name: "Yeni BP" }).click();
  await expect(page.locator("#file-name")).toHaveText("devre2.bp");
  const local = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((key) => [key, localStorage.getItem(key)])));
  expect(Object.keys(local).sort()).toEqual(["ludus-circuitus-active-document-v1", "ludus-circuitus-documents-v1"]);
  const savedDocuments = JSON.parse(local["ludus-circuitus-documents-v1"]);
  expect(savedDocuments.map(({ name }) => name).sort()).toEqual(["devre2.bp", "top.bp"]);
  expect(savedDocuments.every((document) => Object.keys(document).sort().join(",") === "bp,id,name" && typeof document.id === "string")).toBe(true);
  expect(savedDocuments.find(({ name }) => name === "devre2.bp").id).toBe(local["ludus-circuitus-active-document-v1"]);
  const persistedValues = JSON.stringify(local);
  expect(persistedValues).not.toMatch(/8\/8 doğru|100\/100|participant|student|age|duration|quiz|score|answer/i);
  expect(await page.evaluate(async () => (await indexedDB.databases()).map(({ name }) => name))).toEqual([]);
  expect(await page.evaluate(() => [sessionStorage.length, document.cookie])).toEqual([0, ""]);
  expect(await context.cookies()).toEqual([]);
  expect(prohibited).toEqual([]);
  expect(requests.some(({ type }) => type === "fetch" || type === "xhr")).toBe(false);
});
