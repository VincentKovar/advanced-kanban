import { expect, test, type Page } from "@playwright/test";

const API_BOARD = {
  id: "b-1",
  column_order: ["col-1", "col-2", "col-3", "col-4", "col-5"],
  columns: {
    "col-1": { id: "col-1", title: "Backlog", card_order: ["card-1", "card-2"] },
    "col-2": { id: "col-2", title: "Discovery", card_order: ["card-3"] },
    "col-3": { id: "col-3", title: "In Progress", card_order: ["card-4", "card-5"] },
    "col-4": { id: "col-4", title: "Review", card_order: ["card-6"] },
    "col-5": { id: "col-5", title: "Done", card_order: ["card-7", "card-8"] },
  },
  cards: {
    "card-1": { id: "card-1", column_id: "col-1", title: "Align roadmap themes", detail: "Draft quarterly themes." },
    "card-2": { id: "card-2", column_id: "col-1", title: "Gather customer signals", detail: "Review support tags." },
    "card-3": { id: "card-3", column_id: "col-2", title: "Prototype analytics view", detail: "Sketch dashboard." },
    "card-4": { id: "card-4", column_id: "col-3", title: "Refine status language", detail: "Standardize labels." },
    "card-5": { id: "card-5", column_id: "col-3", title: "Design card layout", detail: "Add hierarchy." },
    "card-6": { id: "card-6", column_id: "col-4", title: "QA micro-interactions", detail: "Verify hover states." },
    "card-7": { id: "card-7", column_id: "col-5", title: "Ship marketing page", detail: "Final copy delivered." },
    "card-8": { id: "card-8", column_id: "col-5", title: "Close onboarding sprint", detail: "Share internally." },
  },
};

async function mockApi(page: Page) {
  await page.route("/api/auth/login", (route) =>
    route.fulfill({ json: { user_id: "u-1" } })
  );
  await page.route("/api/board", (route) =>
    route.fulfill({ json: API_BOARD })
  );
  // Single handler for all /api/board/** requests, dispatched by method + URL shape
  await page.route("/api/board/**", (route) => {
    const method = route.request().method();
    const url = route.request().url();

    if (method === "POST" && url.includes("/cards")) {
      const body = JSON.parse(route.request().postData() ?? "{}");
      return route.fulfill({
        status: 201,
        json: { id: "card-new", column_id: "col-1", title: body.title, detail: body.detail ?? "" },
      });
    }
    if (method === "DELETE") {
      return route.fulfill({ status: 204, body: "" });
    }
    if (method === "PATCH" && url.includes("/move")) {
      return route.fulfill({ json: { id: "card-1", column_id: "col-4", title: "Align roadmap themes", detail: "" } });
    }
    if (method === "PATCH") {
      return route.fulfill({ json: { id: "col-1", title: "Renamed", card_order: [] } });
    }
    route.continue();
  });
}

async function signIn(page: Page) {
  await page.goto("/");
  await page.getByLabel("Username").fill("user");
  await page.getByLabel("Password").fill("password");
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page.getByRole("heading", { name: "Kanban Studio" })).toBeVisible();
}

test("loads the kanban board from API", async ({ page }) => {
  await mockApi(page);
  await signIn(page);
  await expect(page.locator('[data-testid^="column-"]')).toHaveCount(5);
  await expect(page.getByText("Align roadmap themes")).toBeVisible();
});

test("adds a card to a column", async ({ page }) => {
  await mockApi(page);
  await signIn(page);
  const firstColumn = page.locator('[data-testid^="column-"]').first();
  await firstColumn.getByRole("button", { name: /add a card/i }).click();
  await firstColumn.getByPlaceholder("Card title").fill("Playwright card");
  await firstColumn.getByPlaceholder("Details").fill("Added via e2e.");
  await firstColumn.getByRole("button", { name: /add card/i }).click();
  await expect(firstColumn.getByText("Playwright card")).toBeVisible();
});

test("removes a card", async ({ page }) => {
  await mockApi(page);
  await signIn(page);
  const firstColumn = page.locator('[data-testid^="column-"]').first();
  await firstColumn.getByRole("button", { name: "Delete Align roadmap themes", exact: true }).click();
  await expect(firstColumn.getByText("Align roadmap themes")).not.toBeVisible();
});

test("moves a card between columns", async ({ page }) => {
  await mockApi(page);
  await signIn(page);
  const card = page.getByTestId("card-card-1");
  const targetColumn = page.getByTestId("column-col-4");
  const cardBox = await card.boundingBox();
  const columnBox = await targetColumn.boundingBox();
  if (!cardBox || !columnBox) throw new Error("Unable to resolve drag coordinates.");

  await page.mouse.move(cardBox.x + cardBox.width / 2, cardBox.y + cardBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(columnBox.x + columnBox.width / 2, columnBox.y + 120, { steps: 12 });
  await page.mouse.up();
  await expect(targetColumn.getByTestId("card-card-1")).toBeVisible();
});
