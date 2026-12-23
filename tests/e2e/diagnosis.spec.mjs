import { test, expect } from "@playwright/test";

test("teşhis akışı ölçüm alır, çözümü gösterir ve yeniden başlar", async ({
  page,
}) => {
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Teşhis et" }).click();
  const dialog = page.getByRole("dialog", { name: "Gizli hatayı bul" });
  await expect(dialog).toBeVisible();
  await page.getByRole("button", { name: "Yeni teşhis başlat" }).click();
  await expect(page.locator("#fault-count")).toContainText("olasılık kaldı");
  for (
    let i = 0;
    i < 16 &&
    (await page.getByRole("button", { name: "Devreyi ölç" }).isEnabled());
    i++
  ) {
    await page.getByRole("button", { name: "Devreyi ölç" }).click();
  }
  await expect(page.locator("#fault-observations")).toContainText("beklenen");
  await expect(page.locator("#fault-observations")).toContainText("gözlenen");
  await expect(page.locator("#fault-result")).toBeVisible();
  await page.getByRole("button", { name: "Yeni teşhis başlat" }).click();
  await expect(page.locator("#fault-observations")).toBeEmpty();
  await page.getByRole("button", { name: "Teşhis penceresini kapat" }).click();
  await expect(dialog).not.toBeVisible();
});

test("sağlam devre hipotezi de çözülebilir", async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Teşhis et" }).click();
  await page.getByRole("button", { name: "Yeni teşhis başlat" }).click();
  for (
    let i = 0;
    i < 16 &&
    (await page.getByRole("button", { name: "Devreyi ölç" }).isEnabled());
    i++
  ) {
    await page.getByRole("button", { name: "Devreyi ölç" }).click();
  }
  await expect(page.locator("#fault-result")).toContainText(
    "Devre sağlam görünüyor",
  );
});

test("dar ekranda teşhis paneli yatay taşmaz", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/playground/");
  await page.getByRole("button", { name: "Teşhis et" }).click();
  const dialog = page.locator("#fault-dialog");
  await expect(dialog).toBeVisible();
  await page.getByRole("button", { name: "Yeni teşhis başlat" }).click();
  const overflow = await dialog.evaluate(
    (el) => el.scrollWidth > el.clientWidth,
  );
  expect(overflow).toBe(false);
});
