import { test, expect } from "@playwright/test";

test("customer can log in", async ({ page }) => {
  await page.goto("/login");

  await page.getByLabel("Email").fill("customer@example.com");
  await page.getByLabel("Password").fill("TestPassword123!");

  await page.getByRole("button", { name: "Login" }).click();

  await expect(page).toHaveURL(/dashboard|account/);
});