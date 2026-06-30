import type { ApiBoard, Card, Column } from "@/lib/kanban";

async function apiFetch<T>(
  path: string,
  userId: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-User-Id": userId,
      ...options.headers,
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API ${res.status}: ${text}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export async function login(
  username: string,
  password: string
): Promise<{ user_id: string }> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error("Invalid credentials");
  return res.json();
}

export const getBoard = (userId: string): Promise<ApiBoard> =>
  apiFetch("/board", userId);

export const renameColumn = (
  userId: string,
  columnId: string,
  title: string
): Promise<Column> =>
  apiFetch(`/board/columns/${columnId}`, userId, {
    method: "PATCH",
    body: JSON.stringify({ title }),
  });

export const addCard = (
  userId: string,
  columnId: string,
  title: string,
  detail: string
): Promise<Card> =>
  apiFetch(`/board/columns/${columnId}/cards`, userId, {
    method: "POST",
    body: JSON.stringify({ title, detail }),
  });

export const deleteCard = (userId: string, cardId: string): Promise<void> =>
  apiFetch(`/board/cards/${cardId}`, userId, { method: "DELETE" });

export const moveCardApi = (
  userId: string,
  cardId: string,
  targetColumnId: string,
  beforeCardId: string | null
): Promise<Card> =>
  apiFetch(`/board/cards/${cardId}/move`, userId, {
    method: "PATCH",
    body: JSON.stringify({
      target_column_id: targetColumnId,
      before_card_id: beforeCardId,
    }),
  });
