/// <reference types="vitest" />

import { HttpError } from "./fetcher";

describe("HttpError", () => {
  it("preserves message, status, code, and details", () => {
    const error = new HttpError("failed", 400, "INVALID", { field: "name" });

    expect(error.message).toBe("failed");
    expect(error.status).toBe(400);
    expect(error.code).toBe("INVALID");
    expect(error.details).toEqual({ field: "name" });
  });

  it("omits optional fields when not provided", () => {
    const error = new HttpError("oops", 500);

    expect(error.message).toBe("oops");
    expect(error.status).toBe(500);
    expect(error.code).toBeUndefined();
    expect(error.details).toBeUndefined();
  });
});
