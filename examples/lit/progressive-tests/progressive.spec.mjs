import { test, expect } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Test browser-owned focus, disclosure and form navigation with no app scripts.
// The webServer config runs the real Python GET form fixture.
const nativeRecipe = pathToFileURL(
  resolve(import.meta.dirname, "../../../examples/native-recipes.html")
).href;

test("floating labels, disclosure, and full GET fallback work without JavaScript", async ({ page }) => {
  await page.goto(nativeRecipe);
  const input = page.locator("#example-email");
  const label = page.locator('label[for="example-email"]');

  for (const width of [900, 320]) {
    await page.setViewportSize({ width, height: 820 });
    await input.blur();
    await label.scrollIntoViewIfNeeded();
    const rect = await label.boundingBox();
    expect(rect?.width).toBeGreaterThan(0);
    expect(rect?.height).toBeGreaterThan(0);
    await page.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2);
    await expect(input).toBeFocused();
  }

  const fallback = page.locator("#native-report-fallback");
  await fallback.locator("summary").click();
  await expect(fallback.getByText("System report: operational.", { exact: false })).toBeVisible();

  await page.goto("http://127.0.0.1:8765/examples/htmx.html");
  await page.locator("#query").fill("Acme");
  await page.locator("#search-button").click();
  await page.waitForURL("**/customers/search?q=Acme");
  await expect(page.getByText("Acme Corporation")).toBeVisible();
  await expect(page.locator("#query")).toHaveValue("Acme");
  await expect(page.locator("body.syn-root")).toHaveCount(1);
});

test("native chart gallery stays accessible and contained without JavaScript", async ({ page }) => {
  const path = pathToFileURL(resolve(import.meta.dirname, "../../../examples/viz.html")).href;
  await page.goto(path);
  const chart = page.locator("#native-charts figure");
  await expect(chart).toHaveCount(15);
  await expect(page.locator("script")).toHaveCount(0);
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 820 });
    for(const figure of await chart.all()) {
      await expect(figure.locator("svg[role=img]")).toBeVisible();
      await expect(figure.locator("p.syn-caption")).toBeVisible();
      expect(await figure.locator("svg > title").textContent()).toBeTruthy();
      expect(await figure.locator("svg > desc").textContent()).toBeTruthy();
      const bounds = await figure.boundingBox();
      expect(bounds).not.toBeNull();
      expect(bounds.x).toBeGreaterThanOrEqual(-1);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 1);
      for (const child of [figure.locator("svg"), figure.locator("p.syn-caption")]) {
        const rect = await child.boundingBox();
        expect(rect).not.toBeNull();
        expect(rect.x).toBeGreaterThanOrEqual(bounds.x - 1);
        expect(rect.x + rect.width).toBeLessThanOrEqual(bounds.x + bounds.width + 1);
      }
    }
  }
});
