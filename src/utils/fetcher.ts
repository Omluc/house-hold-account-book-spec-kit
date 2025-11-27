import ky from "ky";

type ErrorBody = {
  message?: string;
  code?: string;
  details?: unknown;
  fieldErrors?: Record<string, string[]>;
  [key: string]: unknown;
};

export class HttpError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
    public details?: unknown,
    public fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

const parseError = async (response: Response) => {
  try {
    const json = (await response.json()) as { error?: ErrorBody } | ErrorBody;
    const payload = ("error" in json && json.error ? json.error : json) as ErrorBody;
    return payload;
  } catch {
    return null;
  }
};

export const api = ky.create({
  credentials: "same-origin",
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
  hooks: {
    afterResponse: [
      async (_request, _options, response) => {
        if (response.ok) return response;
        const payload = await parseError(response.clone());
        const message = payload?.message ?? response.statusText;
        throw new HttpError(
          message,
          response.status,
          payload?.code,
          payload ?? undefined,
          payload?.fieldErrors,
        );
      },
    ],
  },
});

export async function fetcher<T>(url: string): Promise<T> {
  return api.get(url).json<T>();
}
