import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("IYERN routes, filters, accessibility and responsive layouts", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/iyern");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Researching the Economy of Tomorrow");
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
  await page.getByLabel("Research category", { exact: true }).selectOption("policy");
  await page.getByRole("searchbox").fill("inflation");
  await page.reload();
  await expect(page.getByRole("searchbox")).toHaveValue("inflation");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByLabel("Research category", { exact: true })).toHaveValue("all");
  for (const route of ["journal", "forum", "fellowship", "challenge"]) {
    await page.goto(`/iyern/${route}`);
    await expect(page.locator(`#${route}`)).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://finance4all-global-reach.vercel.app/iyern/${route}`);
  }
  await page.goto("/iyern/articles/missing");
  await expect(page.getByRole("heading", { name: "Article unavailable" })).toBeVisible();
  await page.goto("/");
  await page.getByRole("link", { name: "Open IYERN", exact: true }).click();
  await expect(page).toHaveURL(/\/iyern$/);
  await page.goto("/learn");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
});

test("IYERN literal all query is not a no-category sentinel", async ({ page }) => {
  // Exercise the local fixture only, without contacting external services.
  await page.route("**/*", route => new URL(route.request().url()).hostname === "127.0.0.1" ? route.continue() : route.abort());
  await page.goto("/iyern/forum?campaign=source&tag=alpha&tag=beta#forum");
  const search = page.getByRole("searchbox");
  const category = page.getByLabel("Research category", { exact: true });
  const assertRoute = (query: string | null, categoryValue: string | null) => {
    const url = new URL(page.url());
    expect(url.searchParams.get("q")).toBe(query);
    expect(url.searchParams.get("category")).toBe(categoryValue);
    expect(url.searchParams.get("campaign")).toBe("source");
    expect(url.searchParams.getAll("tag")).toEqual(["alpha", "beta"]);
    expect(url.hash).toBe("#forum");
  };
  await search.fill("all");
  await expect(search).toHaveValue("all");
  await expect.poll(() => new URL(page.url()).searchParams.get("q")).toBe("all");
  assertRoute("all", null);
  await category.selectOption("policy");
  await expect.poll(() => new URL(page.url()).searchParams.get("category")).toBe("policy");
  assertRoute("all", "policy");
  await page.reload();
  await expect(search).toHaveValue("all");
  await expect(category).toHaveValue("policy");
  await category.selectOption("all");
  await expect.poll(() => new URL(page.url()).searchParams.get("category")).toBeNull();
  await expect(search).toHaveValue("all");
  assertRoute("all", null);
  await search.fill("");
  await expect.poll(() => new URL(page.url()).searchParams.get("q")).toBeNull();
  await expect(search).toHaveValue("");
  assertRoute(null, null);
  await search.fill("all");
  // Wait for committed route and controlled input state before clicking a
  // conditional button that is mounted only once either filter is active.
  await expect.poll(() => new URL(page.url()).searchParams.get("q")).toBe("all");
  await expect(search).toHaveValue("all");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(search).toHaveValue("");
  await expect(category).toHaveValue("all");
  await expect.poll(() => new URL(page.url()).searchParams.get("q")).toBeNull();
  assertRoute(null, null);
});
