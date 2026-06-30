import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { KanbanBoard } from "@/components/KanbanBoard";
import type { ApiBoard } from "@/lib/kanban";

const mockBoard: ApiBoard = {
  id: "b-1",
  column_order: ["col-1", "col-2", "col-3", "col-4", "col-5"],
  columns: {
    "col-1": { id: "col-1", title: "Backlog", card_order: ["card-1"] },
    "col-2": { id: "col-2", title: "Discovery", card_order: [] },
    "col-3": { id: "col-3", title: "In Progress", card_order: [] },
    "col-4": { id: "col-4", title: "Review", card_order: [] },
    "col-5": { id: "col-5", title: "Done", card_order: [] },
  },
  cards: {
    "card-1": { id: "card-1", column_id: "col-1", title: "Test card", detail: "Details here" },
  },
};

function mockFetch(overrides: Record<string, unknown> = {}) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, options?: RequestInit) => {
      if (url === "/api/board" && (!options?.method || options.method === "GET")) {
        return { ok: true, status: 200, json: async () => mockBoard };
      }
      if (url.includes("/cards") && options?.method === "POST") {
        const body = JSON.parse(options.body as string);
        const card = { id: "card-new", column_id: "col-1", title: body.title, detail: body.detail ?? "" };
        return { ok: true, status: 201, json: async () => ({ ...card, ...overrides }) };
      }
      if (url.includes("/cards/") && options?.method === "DELETE") {
        return { ok: true, status: 204, json: async () => undefined };
      }
      if (url.includes("/columns/") && options?.method === "PATCH") {
        const body = JSON.parse(options.body as string);
        return { ok: true, status: 200, json: async () => ({ id: "col-1", title: body.title, card_order: [] }) };
      }
      return { ok: true, status: 200, json: async () => ({}) };
    })
  );
}

beforeEach(() => mockFetch());
afterEach(() => vi.restoreAllMocks());

describe("KanbanBoard (API-backed)", () => {
  it("renders five columns after loading", async () => {
    render(<KanbanBoard userId="u-1" />);
    await waitFor(() =>
      expect(screen.getAllByTestId(/^column-/)).toHaveLength(5)
    );
  });

  it("shows loading state before board arrives", () => {
    render(<KanbanBoard userId="u-1" />);
    expect(screen.getByText(/loading board/i)).toBeInTheDocument();
  });

  it("shows error banner when fetch fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network error")));
    render(<KanbanBoard userId="u-1" />);
    await waitFor(() =>
      expect(screen.getByRole("alert")).toBeInTheDocument()
    );
  });

  it("adds a card via API and shows it", async () => {
    render(<KanbanBoard userId="u-1" />);
    const col = await screen.findByTestId("column-col-1");
    await userEvent.click(within(col).getByRole("button", { name: /add a card/i }));
    await userEvent.type(within(col).getByPlaceholderText(/card title/i), "New card");
    await userEvent.click(within(col).getByRole("button", { name: /add card/i }));
    await waitFor(() =>
      expect(within(col).getByText("New card")).toBeInTheDocument()
    );
  });

  it("removes a card via API", async () => {
    render(<KanbanBoard userId="u-1" />);
    const col = await screen.findByTestId("column-col-1");
    await userEvent.click(
      within(col).getByRole("button", { name: /delete test card/i })
    );
    await waitFor(() =>
      expect(within(col).queryByText("Test card")).not.toBeInTheDocument()
    );
  });
});
