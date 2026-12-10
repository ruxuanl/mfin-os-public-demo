import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

test("fresh visitor navigates all sections without console errors, failed responses, or external requests", async ({ page, baseURL }, testInfo) => {
  const problems: string[] = [];
  const origin = new URL(baseURL!).origin;
  page.on("pageerror", error => problems.push(error.message));
  page.on("console", message => { if (message.type() === "error") problems.push(message.text()); });
  page.on("response", response => { if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`); });
  page.on("requestfailed", request => { if (request.failure()?.errorText !== "net::ERR_ABORTED") problems.push(request.url()); });
  page.on("request", request => {
    const url = new URL(request.url());
    if (url.protocol.startsWith("http") && url.origin !== origin) problems.push(`External request ${url.hostname}`);
  });
  await page.goto("/");
  const ready = () => expect(page.locator(".app-frame")).toHaveAttribute("data-ready", "true");
  await ready();
  await expect(page.getByRole("heading", { name: "Today’s workspace" })).toBeVisible();
  const screenshots = process.env.DEMO_SCREENSHOTS;
  if (screenshots) await mkdir(screenshots, { recursive: true });
  async function capture(name: string) {
    if (screenshots) await page.screenshot({ path: join(screenshots, name), fullPage: testInfo.project.name === "desktop", animations: "disabled", scale: "css" });
  }
  await capture(testInfo.project.name === "mobile" ? "05-mobile-today.png" : "01-today.png");
  await page.getByRole("link", { name: "Explore AI infrastructure" }).click();
  await ready();
  await expect(page.getByRole("heading", { name: "AI infrastructure coverage" })).toBeVisible();
  await page.getByRole("button", { name: "Bull", exact: true }).click();
  await page.getByRole("button", { name: /^Q2:/ }).click();
  await expect(page.locator(".chart-readout")).toContainText("8.17bn");
  await page.getByLabel("Thesis note").fill("Check sustained gross margin.");
  await page.getByRole("button", { name: "Save note" }).click();
  if (testInfo.project.name === "desktop") {
    await expect(page.getByText("Thesis note saved.")).toBeHidden();
    await capture("02-research.png");
  }
  await page.reload();
  await expect(page.getByLabel("Thesis note")).toHaveValue("Check sustained gross margin.");
  await page.getByRole("navigation").getByRole("link", { name: "Inbox" }).click();
  await ready();
  await expect(page.getByRole("heading", { name: "Source inbox" })).toBeVisible();
  await page.getByLabel("Search sources").fill("800G");
  await expect(page.getByRole("heading", { name: /800G orders/ })).toBeVisible();
  await page.getByRole("button", { name: "Mark reviewed" }).click();
  await expect(page.getByRole("button", { name: "Move to review" })).toBeVisible();
  await page.getByRole("link", { name: "Open brief workflow" }).click();
  await ready();
  await expect(page.getByLabel("Coverage theme")).toHaveValue("networking");
  await page.getByRole("button", { name: "Generate sample brief" }).click();
  await expect(page.getByText("Pending approval")).toBeVisible();
  if (testInfo.project.name === "desktop") await capture("03-workflow.png");
  await page.getByRole("button", { name: "Approve & save" }).click();
  await expect(page.getByText("Source-linked brief saved.")).toBeVisible();
  await page.getByRole("button", { name: "Undo save" }).click();
  await expect(page.getByText("Awaiting draft")).toBeVisible();
  await page.getByRole("navigation").getByRole("link", { name: "Pipeline" }).click();
  await ready();
  await page.getByRole("button", { name: "Sample radar" }).click();
  await page.getByRole("button", { name: "Add candidate" }).first().click();
  await expect(page.getByRole("heading", { name: "Cloud Platforms Research Intern" })).toBeVisible();
  await page.getByRole("button", { name: "Import a JD" }).click();
  await page.getByRole("button", { name: "Load sample JD" }).click();
  await page.getByRole("button", { name: "Extract fields" }).click();
  await expect(page.getByLabel("Firm", { exact: true })).toHaveValue("Glenhaven Securities");
  await page.getByRole("button", { name: "Save candidate" }).click();
  await page.getByRole("combobox", { name: "Stage", exact: true }).selectOption("tracking");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByLabel("Filter by stage").selectOption("tracking");
  await expect(page.getByRole("button", { name: /Glenhaven Securities/ })).toBeVisible();
  if (testInfo.project.name === "desktop") {
    await expect(page.getByText("Opportunity updated.")).toBeHidden();
    await capture("04-pipeline.png");
  }
  await page.getByRole("button", { name: "Graduate roles" }).click();
  await expect(page.getByRole("heading", { name: "Global Markets Graduate Analyst" })).toBeVisible();
  await page.getByRole("navigation").getByRole("link", { name: "About" }).click();
  await ready();
  await expect(page.getByRole("heading", { name: "About MFin OS" })).toBeVisible();
  await page.getByRole("button", { name: "中文" }).click();
  await expect(page.getByRole("heading", { name: "关于 MFin OS" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hans");
  await page.getByRole("button", { name: "EN", exact: true }).click();
  await page.getByRole("navigation").getByRole("link", { name: "Today", exact: true }).click();
  await ready();
  const task = page.getByRole("checkbox", { name: "Complete Update accelerator shipment assumptions" });
  await task.check();
  await expect(task).toBeChecked();
  await page.getByRole("button", { name: "Reset demo" }).click();
  await expect(task).not.toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.getByRole("navigation").getByRole("link", { name: "Pipeline" }).click();
  await expect(page.getByRole("button", { name: /Glenhaven Securities/ })).toHaveCount(0);
  expect(problems).toEqual([]);
});

test("private integrations have no public routes or database surface", async ({ request }) => {
  for (const path of ["/api/internal/gmail-sync", "/api/internal/calendar-sync", "/api/materials", "/auth/callback", "/login/", "/.env", "/.git/config"]) {
    expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(404);
  }
  const home = await request.get("/");
  expect(home.headers()["content-security-policy"]).toContain("connect-src 'self'");
  expect(home.headers()["content-type"]).toContain("text/html");
});
