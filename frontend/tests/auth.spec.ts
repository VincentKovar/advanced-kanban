import { expect, test, type Page } from "@playwright/test";

async function mockLoginSuccess(page: Page) {
  await page.route("/api/auth/login", (route) =>
    route.fulfill({ json: { user_id: "u-1" } })
  );
  await page.route("/api/board", (route) =>
    route.fulfill({
      json: {
        id: "b-1",
        column_order: ["col-1", "col-2", "col-3", "col-4", "col-5"],
        columns: {
          "col-1": { id: "col-1", title: "Backlog", card_order: [] },
          "col-2": { id: "col-2", title: "Discovery", card_order: [] },
          "col-3": { id: "col-3", title: "In Progress", card_order: [] },
          "col-4": { id: "col-4", title: "Review", card_order: [] },
          "col-5": { id: "col-5", title: "Done", card_order: [] },
        },
        cards: {},
      },
    })
  );
}

async function mockLoginFailure(page: Page) {
  await page.route("/api/auth/login", (route) =>
    route.fulfill({ status: 401, json: { detail: "Invalid credentials" } })
  );
}

test("board is not visible before signing in", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await expect(page.locator('[data-testid^="column-"]')).toHaveCount(0);
});

test("wrong credentials show an error and do not reveal the board", async ({ page }) => {
  await mockLoginFailure(page);
  await page.goto("/");
  await page.getByLabel("Username").fill("user");
  await page.getByLabel("Password").fill("wrong");
  await page.getByRole("button", { name: /sign in/i }).click();

  await expect(page.getByText("Invalid username or password.")).toBeVisible();
  await expect(page.locator('[data-testid^="column-"]')).toHaveCount(0);
});

test("correct credentials reveal the board", async ({ page }) => {
  await mockLoginSuccess(page);
  await page.goto("/");
  await page.getByLabel("Username").fill("user");
  await page.getByLabel("Password").fill("password");
  await page.getByRole("button", { name: /sign in/i }).click();

  await expect(page.getByRole("heading", { name: "Kanban Studio" })).toBeVisible();
  await expect(page.locator('[data-testid^="column-"]')).toHaveCount(5);
});

test("log out returns to the sign-in screen", async ({ page }) => {
  await mockLoginSuccess(page);
  await page.goto("/");
  await page.getByLabel("Username").fill("user");
  await page.getByLabel("Password").fill("password");
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page.getByRole("heading", { name: "Kanban Studio" })).toBeVisible();

  await page.getByRole("button", { name: /log out/i }).click();

  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await expect(page.locator('[data-testid^="column-"]')).toHaveCount(0);
});
