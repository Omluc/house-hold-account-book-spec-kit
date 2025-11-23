"use client";

import type { EntryInputParsed } from "@/app/(dashboard)/_lib/schema";
import { api } from "@/utils/fetcher";

export const entryKeys = {
  list: "/api/entries" as const,
  paginated: (offset: number, limit: number) => `/api/entries?offset=${offset}&limit=${limit}`,
  detail: (id: string) => `/api/entries/${id}`,
};

export async function createEntryAction(input: EntryInputParsed) {
  const payload = { ...input, memo: input.memo?.trim() || undefined };
  return api.post(entryKeys.list, { json: payload }).json();
}

export async function deleteEntryAction(id: string) {
  return api.delete(entryKeys.detail(id)).json();
}
