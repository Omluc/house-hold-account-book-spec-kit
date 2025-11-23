export type MonthlyReportRow = {
  month: string; // YYYY-MM
  income: number;
  expense: number;
  balance: number;
};

export type ReportResponse = {
  monthly: MonthlyReportRow[];
  totals: {
    income: number;
    expense: number;
    balance: number;
  };
};
