import { expect, test } from "@playwright/test";

const mockEntries = {
  entries: [
    { id: "1", type: "income", amount: 20000, date: "2024-12-01", memo: "給料" },
    { id: "2", type: "expense", amount: 1200, date: "2024-12-02", memo: "昼食" },
  ],
  total: 2,
  totals: { income: 20000, expense: 1200, balance: 18800 },
};

test.describe("ホーム", () => {
  test("APIをモックしてトップページを操作できる", async ({ page }) => {
    await page.route("**/api/entries", async (route) => {
      if (route.request().method() === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(mockEntries),
        });
        return;
      }
      if (route.request().method() === "POST") {
        await route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
        return;
      }
      await route.continue();
    });

    await page.goto("/");

    await expect(page.getByRole("link", { name: "家計簿アプリ" })).toBeVisible();
    await expect(page.getByText("最近の記録")).toBeVisible();
    await expect(page.getByText("給料")).toBeVisible();
    await expect(page.getByText("昼食")).toBeVisible();

    await page.getByLabel("金額（円）").fill("2500");
    await page.getByLabel("メモ（任意）").fill("テスト記録");
    await page.getByRole("button", { name: "収入" }).click();
    await page.getByRole("button", { name: "追加する" }).click();

    await expect(page.getByText("保存しました")).toBeVisible();
  });
});
