export async function fetcher<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init);
  if (!res.ok) {
    const message = await res
      .text()
      .catch(() => res.statusText || "Network error");
    const error = new Error(message || "Network error");
    (error as Error & { status?: number }).status = res.status;
    throw error;
  }
  return res.json();
}
