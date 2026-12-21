import { test, expect } from "@playwright/test";

test.describe("Public Routes Smoke Tests", () => {
  test("homepage renders with heading and skip-to-content target", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Ajibola/);

    // Skip-to-content accessibility check
    const skipLink = page.locator('a[href="#main-content"]');
    await expect(skipLink).toBeAttached();
    await expect(skipLink).toHaveText("Skip to content");

    const main = page.locator("#main-content");
    await expect(main).toBeVisible();
    await expect(main.locator("h1")).toBeVisible();
    await expect(main.getByRole("link", { name: /Get in touch/i })).toHaveAttribute("href", "/contact");
    await expect(page.getByText("Present", { exact: true })).toHaveCount(0);
  });

  test("about page shows practice areas and a CV request link", async ({ page }) => {
    await page.goto("/about");
    await expect(page.locator("h1")).toHaveText("About");
    await expect(page.getByRole("link", { name: /Request my CV/i })).toHaveAttribute("href", "/contact?reason=cv");
  });

  test("work listing page loads", async ({ page }) => {
    await page.goto("/work");
    const main = page.locator("#main-content");
    await expect(main.locator("h1")).toContainText("Selected work");
    await expect(main.locator("ul li a").first()).toBeVisible();
  });

  test("work detail page loads from the list", async ({ page }) => {
    await page.goto("/work");
    const first = page.locator("#main-content ul li a").first();
    const href = await first.getAttribute("href");
    await first.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect(page.locator("#main-content h1")).toBeVisible();
  });

  test("lab page loads", async ({ page }) => {
    await page.goto("/lab");
    await expect(page.locator("#main-content h1")).toContainText("Lab");
  });

  test("notes listing page loads", async ({ page }) => {
    await page.goto("/notes");
    const main = page.locator("#main-content");
    await expect(main).toBeVisible();
    await expect(main.locator("h1")).toContainText("Notes & Writing");
  });

  test("cv redirects to about", async ({ page }) => {
    await page.goto("/cv");
    await expect(page).toHaveURL(/\/about$/);
  });

  test("lab, contact and privacy pages load", async ({ page }) => {
    for (const path of ["/lab", "/contact", "/privacy"]) {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toBeVisible();
    }
  });

  test("contact preselects the CV reason", async ({ page }) => {
    await page.goto("/contact?reason=cv");
    await expect(page.locator('select[name="reason"]')).toHaveValue("cv");
  });

  test("licenses page loads", async ({ page }) => {
    await page.goto("/licenses");
    const main = page.locator("#main-content");
    await expect(main).toBeVisible();
    await expect(main.locator("h1")).toContainText("Licenses");
  });
});

test.describe("Redirects (spec 0001 child 0002, spec 0002)", () => {
  const cases: [string, RegExp][] = [
    ["/projects", /\/work\?from=projects$/],
    ["/projects/", /\/work\?from=projects$/],
    ["/sandbox", /\/work\?type=sandbox$/],
    ["/side-projects", /\/work\?type=side$/],
    ["/blog", /\/notes$/],
    ["/cv", /\/about$/],
  ];
  for (const [from, to] of cases) {
    test(`${from} redirects`, async ({ request }) => {
      const res = await request.get(from, { maxRedirects: 0 });
      expect([301, 307, 308]).toContain(res.status());
      expect(res.headers()["location"]).toMatch(to);
    });
  }
});

test.describe("Admin Auth Gate Smoke Tests", () => {
  test("unauthenticated access to /admin redirects to /admin/login", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.locator("h1")).toContainText("Admin sign in");
  });

  test("unauthenticated access to /admin/manage/skills redirects to /admin/login", async ({ page }) => {
    await page.goto("/admin/manage/skills");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});

test.describe("Contact Form Validation Smoke Tests", () => {
  test("contact form fields are present with HTML5 validation constraints", async ({ page }) => {
    await page.goto("/contact");

    const form = page.locator("form").filter({ hasText: "Send Message" });
    await expect(form).toBeVisible();

    const nameInput = form.locator('input[name="name"]');
    const emailInput = form.locator('input[name="email"]');
    const messageInput = form.locator('textarea[name="message"]');

    await expect(nameInput).toBeVisible();
    await expect(nameInput).toHaveAttribute("required", "");

    await expect(emailInput).toBeVisible();
    await expect(emailInput).toHaveAttribute("required", "");
    await expect(emailInput).toHaveAttribute("type", "email");

    await expect(messageInput).toBeVisible();
    await expect(messageInput).toHaveAttribute("required", "");
  });
});
