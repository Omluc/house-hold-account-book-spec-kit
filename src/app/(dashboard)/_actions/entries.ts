"use client";

import { mutate } from "swr";
import { reportKeys } from "@/app/(dashboard)/_actions/reports";
import type { EntryInputParsed } from "@/app/(dashboard)/_lib/schema";
import { api, HttpError } from "@/utils/fetcher";

export const entryKeys = {
  list: "/api/entries" as const,
  paginated: (offset: number, limit: number, params?: { memo?: string }) => {
    const searchParams = new URLSearchParams();
    searchParams.set("offset", String(offset));
    searchParams.set("limit", String(limit));
    if (params?.memo) {
      searchParams.set("memo", params.memo);
    }
    return `/api/entries?${searchParams.toString()}`;
  },
  detail: (id: string) => `/api/entries/${id}`,
};

export async function createEntryAction(input: EntryInputParsed) {
  const payload = { ...input, memo: input.memo?.trim() || undefined };
  try {
    return await api.post(entryKeys.list, { json: payload }).json();
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError("保存に失敗しました", 500, undefined, err);
  }
}

export async function deleteEntryAction(id: string) {
  try {
    await api.delete(entryKeys.detail(id));
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError("削除に失敗しました", 500, undefined, err);
  }
}

export async function invalidateEntries() {
  await Promise.all([
    mutate((key) => typeof key === "string" && key.startsWith(entryKeys.list)),
    mutate(reportKeys.summary),
  ]);
}
