/// <reference types="vitest" />

import { HttpError } from "./fetcher";

describe("HttpError", () => {
  it("preserves message, status, code, details, and field errors", () => {
    const details = { field: "name", fieldErrors: { amount: ["required"] } };
    const error = new HttpError("failed", 400, "INVALID", details, details.fieldErrors);

    expect(error.message).toBe("failed");
    expect(error.status).toBe(400);
    expect(error.code).toBe("INVALID");
    expect(error.details).toEqual(details);
    expect(error.fieldErrors).toEqual({ amount: ["required"] });
  });

  it("omits optional fields when not provided", () => {
    const error = new HttpError("oops", 500);

    expect(error.message).toBe("oops");
    expect(error.status).toBe(500);
    expect(error.code).toBeUndefined();
    expect(error.details).toBeUndefined();
    expect(error.fieldErrors).toBeUndefined();
  });
});
