import { test, expect } from "@playwright/test";
import path from "path";
import fs from "fs";
import os from "os";

// Create a small PNG fixture in tmp dir
function createTestImage(): string {
  // 1x1 red pixel PNG (base64)
  const png1x1 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwADhQGAWjR9awAAAABJRU5ErkJggg==";
  const buf = Buffer.from(png1x1, "base64");
  const p = path.join(os.tmpdir(), "test-image.png");
  fs.writeFileSync(p, buf);
  return p;
}

const imagePath = createTestImage();

test("page loads and shows drop zone placeholder", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("drop-zone")).toBeVisible();
  await expect(page.getByTestId("canvas-placeholder")).toBeVisible();
});

test("download button is disabled before upload", async ({ page }) => {
  await page.goto("/");
  const btn = page.getByTestId("download-btn");
  await expect(btn).toBeDisabled();
});

test("uploading image renders canvas and hides placeholder", async ({ page }) => {
  await page.goto("/");
  const input = page.getByTestId("file-input");
  await input.setInputFiles(imagePath);
  await expect(page.getByTestId("canvas-placeholder")).not.toBeVisible();
  await expect(page.getByTestId("canvas")).toBeVisible();
});

test("download button enabled after upload", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("file-input").setInputFiles(imagePath);
  await expect(page.getByTestId("download-btn")).toBeEnabled();
});

test("clicking a filter button activates it", async ({ page }) => {
  await page.goto("/");
  const btn = page.getByTestId("filter-btn-grayscale");
  await btn.click();
  // active button gets cyan text class
  await expect(btn).toHaveClass(/text-\[#00c2c7\]/);
});

test("brightness/contrast filter shows sliders, other filters hide them", async ({ page }) => {
  await page.goto("/");
  // sliders not visible initially
  await expect(page.getByTestId("filter-controls")).not.toBeVisible();
  // click brightness-contrast
  await page.getByTestId("filter-btn-brightness-contrast").click();
  await expect(page.getByTestId("filter-controls")).toBeVisible();
  await expect(page.getByTestId("brightness-slider")).toBeVisible();
  await expect(page.getByTestId("contrast-slider")).toBeVisible();
  // switch to another filter — sliders disappear
  await page.getByTestId("filter-btn-grayscale").click();
  await expect(page.getByTestId("filter-controls")).not.toBeVisible();
});

test("all filter buttons are present", async ({ page }) => {
  await page.goto("/");
  const filters = [
    "none", "grayscale", "sepia", "invert",
    "brightness-contrast", "fade", "cross-process",
    "barrel", "ripple", "swirl",
  ];
  for (const f of filters) {
    await expect(page.getByTestId(`filter-btn-${f}`)).toBeVisible();
  }
});

test("download triggers file download", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("file-input").setInputFiles(imagePath);
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByTestId("download-btn").click(),
  ]);
  expect(download.suggestedFilename()).toBe("filtered-image.png");
});
