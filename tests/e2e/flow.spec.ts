import { expect, test, type Page, type TestInfo } from "@playwright/test";

const shot = async (page: Page, info: TestInfo, name: string, fullPage = true) => {
  await page.evaluate(() => window.scrollTo(0, 0)); // sticky mobile header must sit at the top of full-page captures
  await page.waitForTimeout(900); // let chart entry animations settle
  await page.screenshot({ path: `proof/screenshots/${info.project.name}-${name}.png`, fullPage });
};

async function go(page: Page, label: string, mobile: boolean, info: TestInfo, menuShot = false) {
  if (mobile) {
    await page.getByRole("button", { name: "Open menu" }).click();
    const drawer = page.getByRole("dialog", { name: "Menu" });
    await expect(drawer).toBeVisible();
    if (menuShot) await shot(page, info, "02b-mobile-menu-open", false);
    await drawer.getByRole("link", { name: label }).click();
  } else {
    await page.getByRole("navigation", { name: "Main" }).first().getByRole("link", { name: label }).click();
  }
}

test("protected routes redirect to login when signed out", async ({ page }) => {
  await page.goto("/customers");
  await expect(page).toHaveURL(/\/login\?next=%2Fcustomers/);
});

test("unknown pages return a real 404", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

test("full flow: login, overview, customers, detail, billing, upgrade, settings, logout", async ({ page }, info) => {
  const mobile = info.project.name === "mobile";

  // Login with the prefilled demo account; first try a wrong password.
  await page.goto("/login");
  await expect(page.getByText("demo@pulseboard.example").first()).toBeVisible();
  await shot(page, info, "01-login");
  await page.getByLabel("Password").fill("wrong-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("#login-error")).toContainText("match the demo account");
  await shot(page, info, "01b-login-error", false);
  await page.getByLabel("Password").fill("pulse-demo-2026");
  await page.getByRole("button", { name: "Sign in" }).click();

  // Overview
  await expect(page).toHaveURL(/\/overview/);
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await expect(page.getByTestId("kpi-mrr")).toContainText("$");
  await expect(page.getByText("Churn rate", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("ARPU", { exact: true }).first()).toBeVisible();
  await shot(page, info, "02-overview-6m");
  await page.getByRole("link", { name: "Last 12 months" }).click();
  await expect(page).toHaveURL(/period=12m/);
  await shot(page, info, "03-overview-12m");

  // Customers: search, filter
  await go(page, "Customers", mobile, info, true);
  await expect(page.getByRole("heading", { name: "Customers", level: 1 })).toBeVisible();
  await expect(page.getByText("500 of 500 customers")).toBeVisible();
  await page.getByPlaceholder("Search name, company or email").fill("physio");
  await expect(page.getByText(/of 500 customers/)).not.toHaveText("500 of 500 customers");
  await page.getByLabel("Filter by plan").selectOption("growth");
  await expect(page).toHaveURL(/q=physio/);
  await shot(page, info, "04-customers-search");
  await page.getByPlaceholder("Search name, company or email").fill("zzzz-no-match");
  await expect(page.getByText("No customers match these filters")).toBeVisible();
  await shot(page, info, "04b-customers-empty", false);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByPlaceholder("Search name, company or email").fill("physio");

  // Customer detail via row click
  const firstRow = page.locator("tbody tr").first();
  const name = (await firstRow.locator("a").first().innerText()).trim();
  await firstRow.locator("td").last().click();
  await expect(page).toHaveURL(/\/customers\/cus_\d{4}/);
  await expect(page.getByRole("heading", { name })).toBeVisible();
  await expect(page.getByRole("list", { name: "Activity timeline" })).toBeVisible();
  await shot(page, info, "05-customer-detail");

  // Billing and simulated upgrade
  await go(page, "Billing", mobile, info);
  await expect(page.getByTestId("billing-mode")).toContainText("Demo checkout");
  await shot(page, info, "06-billing");
  await page.getByRole("button", { name: "Upgrade to Team" }).click();
  await expect(page).toHaveURL(/\/billing\/success\?mode=demo&plan=team/);
  await expect(page.getByRole("heading", { name: /Team \(simulated\)/ })).toBeVisible();
  await shot(page, info, "07-upgrade-success");
  await page.getByRole("link", { name: "Back to billing" }).click();
  await expect(page.getByText("You are on this plan")).toBeVisible();

  // Settings: validation errors, then a valid save, then dark mode
  await go(page, "Settings", mobile, info);
  await page.getByLabel("Full name").fill("");
  await page.getByLabel("Work email").fill("robin@");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await expect(page.getByText(/Enter an email like/)).toBeVisible();
  await shot(page, info, "08-settings-validation");
  await page.getByLabel("Full name").fill("Robin A. Achterberg");
  await page.getByLabel("Work email").fill("robin@fernway.example");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("Profile saved")).toBeVisible();
  await page.getByRole("switch", { name: "Dark mode" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await shot(page, info, "09-settings-dark");
  await go(page, "Overview", mobile, info);
  await expect(page.locator("html")).toHaveClass(/dark/);
  await shot(page, info, "10-overview-dark");

  // Log out (from the header account area on desktop, from the drawer on mobile)
  if (mobile) await page.getByRole("button", { name: "Open menu" }).click();
  const scope = mobile ? page.getByRole("dialog", { name: "Menu" }) : page.getByTestId("account");
  await expect(scope.getByText("Robin A. Achterberg")).toBeVisible();
  await scope.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login\?signedOut=1/);
  await expect(page.getByText("You signed out")).toBeVisible();
  await shot(page, info, "11-logged-out", false);
  await page.goto("/overview");
  await expect(page).toHaveURL(/\/login/);
});
