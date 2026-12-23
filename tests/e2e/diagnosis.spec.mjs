import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    url.pathname =
      url.pathname.replace(/^\/ludus-circuitus(?=\/|$)/, "") || "/";
    route.continue({ url: url.toString() });
  });
});

test("teşhis akışı ölçüm alır, çözümü gösterir ve yeniden başlar", async ({
  page,
}) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Teşhis" }).click();
  const dialog = page.getByRole("dialog", { name: "Gizli hatayı bul" });
  await expect(dialog).toBeVisible();
  await page.getByRole("button", { name: "Yeni teşhis başlat" }).click();
  await expect(page.locator("#fault-count")).toContainText("olasılık kaldı");
  await page.screenshot({
    path: "/tmp/ludus-diagnosis-desktop.png",
    fullPage: true,
  });
  for (
    let i = 0;
    i < 4 &&
    (await page.getByRole("button", { name: "Devreyi ölç" }).isEnabled());
    i++
  ) {
    await page.getByRole("button", { name: "Devreyi ölç" }).click();
  }
  await expect(page.locator("#fault-observations")).toContainText("Beklenen");
  await expect(page.locator("#fault-observations")).toContainText("Gözlenen");
  await expect(page.locator("#fault-result")).toBeVisible();
  await page.getByRole("button", { name: "Yeni teşhis başlat" }).click();
  await page.screenshot({
    path: "/tmp/ludus-diagnosis-mobile.png",
    fullPage: true,
  });
  await expect(page.locator("#fault-observations")).toBeEmpty();
  await page.getByRole("button", { name: "Teşhis penceresini kapat" }).click();
  await expect(dialog).not.toBeVisible();
});

test("sağlam devre hipotezi de çözülebilir", async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Teşhis" }).click();
  await page.getByRole("button", { name: "Yeni teşhis başlat" }).click();
  for (
    let i = 0;
    i < 4 &&
    (await page.getByRole("button", { name: "Devreyi ölç" }).isEnabled());
    i++
  ) {
    await page.getByRole("button", { name: "Devreyi ölç" }).click();
  }
  await expect(page.locator("#fault-candidates")).toContainText("Sağlam devre");
  await expect(page.locator("#fault-result")).toContainText(
    "birkaç olasılıkla uyuşuyor",
  );
});

test("açık BP dosyası üzerinden teşhis başlatılır", async ({ page }) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Teşhis" }).click();
  await page.locator("#fault-source").selectOption("current");
  await page.getByRole("button", { name: "Yeni teşhis başlat" }).click();
  await expect(page.locator("#fault-instructions")).not.toHaveClass(
    /fault-error/,
  );
  await expect(page.locator("#fault-count")).toContainText("olasılık kaldı");
});

test("dar ekranda teşhis paneli yatay taşmaz", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Teşhis" }).click();
  const dialog = page.locator("#fault-dialog");
  await expect(dialog).toBeVisible();
  await page.getByRole("button", { name: "Yeni teşhis başlat" }).click();
  await page.screenshot({
    path: "/tmp/ludus-diagnosis-mobile.png",
    fullPage: true,
  });
  const overflow = await dialog.evaluate(
    (el) => el.scrollWidth > el.clientWidth,
  );
  expect(overflow).toBe(false);
});
