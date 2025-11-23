export type EntryType = "income" | "expense";

export type EntryInput = {
  date: string; // YYYY-MM-DD
  type: EntryType;
  amount: number;
  memo?: string;
};

export type Entry = EntryInput & {
  id: string;
  createdAt: string;
  updatedAt: string;
};

export type EntryListResponse = {
  entries: Entry[];
  total: number;
  limit: number;
  offset: number;
  totals: {
    income: number;
    expense: number;
    balance: number;
  };
};
