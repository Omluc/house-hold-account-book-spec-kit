import ky from "ky";

type ApiError = {
  code?: string;
  message: string;
  details?: unknown;
};

export class HttpError extends Error {
  status: number;
  code?: string;
  details?: unknown;
  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const api = ky.create({
  timeout: 10_000,
  hooks: {
    beforeError: [
      async (error) => {
        const { response } = error;
        let payload: ApiError | null = null;
        try {
          payload = (await response?.clone()?.json())?.error ?? null;
        } catch {
          // ignore
        }
        const message =
          payload?.message ||
          (await response
            ?.clone()
            ?.text()
            .catch(() => null)) ||
          response?.statusText ||
          "Network error";
        const wrapped = new HttpError(
          message,
          response?.status ?? 500,
          payload?.code,
          payload?.details,
        );
        throw wrapped;
      },
    ],
  },
});

export const fetcher = <T>(input: string) => api.get(input).json<T>();
