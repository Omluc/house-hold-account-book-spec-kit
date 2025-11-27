import { useMemo } from "react";
import { useBoundedQueryIndex } from "@/hooks/useBoundedQueryIndex";

export type UseQueryPaginationArgs = {
  key: string;
  pageSize: number;
  totalItems: number;
};

export type UseQueryPaginationResult = {
  page: number;
  setPage: ReturnType<typeof useBoundedQueryIndex>[1];
  start: number;
  end: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
};

export function useQueryPagination({
  key,
  pageSize,
  totalItems,
}: UseQueryPaginationArgs): UseQueryPaginationResult {
  const safePageSize = Math.max(1, pageSize);
  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(totalItems / safePageSize)),
    [safePageSize, totalItems],
  );
  const maxIndex = Math.max(0, totalPages - 1);
  const [page, setPage] = useBoundedQueryIndex(key, maxIndex);
  const start = totalItems === 0 ? 0 : Math.min(page * safePageSize + 1, totalItems);
  const end = totalItems === 0 ? 0 : Math.min((page + 1) * safePageSize, totalItems);
  const hasPrev = page > 0;
  const hasNext = page < maxIndex;

  return { page, setPage, start, end, totalPages, hasPrev, hasNext };
}
