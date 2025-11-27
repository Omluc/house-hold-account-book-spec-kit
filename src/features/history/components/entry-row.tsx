"use client";

import type { Entry } from "@/app/(dashboard)/_types/entry";
import { EntryListItem } from "@/features/entries/components";

type Props = {
  entry: Entry;
};

export function HistoryEntryRow({ entry }: Props) {
  return <EntryListItem entry={entry} href={`/history/${entry.id}`} />;
}
