import { test, expect } from "@playwright/test";

test("customer can get a quote from the advice form", async ({ page }) => {
  await page.goto("/advies");

  await page.getByLabel("rijwoning").check();
  await page.getByRole("button", { name: "Volgende" }).click();
  await expect(page).toHaveURL(/step=2/);

  await page.getByLabel("Woonoppervlakte (m²)").fill("120");
  await page.getByRole("button", { name: "Volgende" }).click();

  await page.getByLabel("Gasverbruik per jaar (m³)").fill("1400");
  await page.getByRole("button", { name: "Bekijk offerte" }).click();

  await expect(page).toHaveURL(/\/offerte\/[0-9a-f-]{36}/);
  await expect(page.getByRole("heading", { name: /offerte/i })).toBeVisible();
  // Price comes from Django: 8.000 (rijwoning) + 120 m² × 40 + 1400 m³ × 2 = 15.600
  await expect(page.getByText(/15\.600/)).toBeVisible();
});
