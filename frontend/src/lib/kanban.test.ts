import { moveCard, fromApiBoard, type Column, type ApiBoard } from "@/lib/kanban";

describe("moveCard", () => {
  const baseColumns: Column[] = [
    { id: "col-a", title: "A", cardIds: ["card-1", "card-2"] },
    { id: "col-b", title: "B", cardIds: ["card-3"] },
  ];

  it("reorders cards in the same column", () => {
    const result = moveCard(baseColumns, "card-2", "card-1");
    expect(result[0].cardIds).toEqual(["card-2", "card-1"]);
  });

  it("moves cards to another column", () => {
    const result = moveCard(baseColumns, "card-2", "card-3");
    expect(result[0].cardIds).toEqual(["card-1"]);
    expect(result[1].cardIds).toEqual(["card-2", "card-3"]);
  });

  it("drops cards to the end of a column", () => {
    const result = moveCard(baseColumns, "card-1", "col-b");
    expect(result[0].cardIds).toEqual(["card-2"]);
    expect(result[1].cardIds).toEqual(["card-3", "card-1"]);
  });
});

describe("fromApiBoard", () => {
  const apiBoard: ApiBoard = {
    id: "b-1",
    column_order: ["col-1", "col-2"],
    columns: {
      "col-1": { id: "col-1", title: "Backlog", card_order: ["card-1"] },
      "col-2": { id: "col-2", title: "Done", card_order: [] },
    },
    cards: {
      "card-1": { id: "card-1", column_id: "col-1", title: "My card", detail: "Details here" },
    },
  };

  it("maps column_order to ordered columns array", () => {
    const board = fromApiBoard(apiBoard);
    expect(board.columns.map((c) => c.id)).toEqual(["col-1", "col-2"]);
  });

  it("maps card_order to cardIds", () => {
    const board = fromApiBoard(apiBoard);
    expect(board.columns[0].cardIds).toEqual(["card-1"]);
  });

  it("maps cards with detail field", () => {
    const board = fromApiBoard(apiBoard);
    expect(board.cards["card-1"].detail).toBe("Details here");
  });
});
