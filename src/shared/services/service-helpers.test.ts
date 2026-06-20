import { z } from "zod";
import { describe, expect, it } from "vitest";

import { parseServiceInput, requireServiceData } from "./service-helpers";
import { ServiceError } from "./service-error";

describe("service helpers", () => {
  it("turns invalid input into a validation service error", () => {
    expect(() =>
      parseServiceInput(z.object({ title: z.string().trim().min(1) }), { title: " " }),
    ).toThrowError(expect.objectContaining({ code: "validation" }));
  });

  it("turns a missing row into a not-found service error", () => {
    expect(() => requireServiceData({ data: null, error: null }, "Task")).toThrowError(
      expect.objectContaining({ code: "not_found" }),
    );
  });

  it("turns a PostgREST error into a database service error", () => {
    const error = { message: "permission denied", code: "42501" };

    expect(() => requireServiceData({ data: null, error }, "Task")).toThrowError(
      new ServiceError("database", "Task operation failed: permission denied", error),
    );
  });
});
