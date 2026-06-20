import type { ZodType } from "zod";

import { ServiceError } from "./service-error";

export function parseServiceInput<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);

  if (!result.success) {
    throw new ServiceError("validation", result.error.issues[0]?.message ?? "Invalid input", result.error);
  }

  return result.data;
}

export function requireServiceData<T>(
  result: { data: T | null; error: { message: string } | null },
  resource: string,
): T {
  if (result.error) {
    throw new ServiceError(
      "database",
      `${resource} operation failed: ${result.error.message}`,
      result.error,
    );
  }

  if (result.data === null) {
    throw new ServiceError("not_found", `${resource} not found`);
  }

  return result.data;
}

export function requireServiceSuccess(
  result: { error: { message: string } | null },
  resource: string,
): void {
  if (result.error) {
    throw new ServiceError(
      "database",
      `${resource} operation failed: ${result.error.message}`,
      result.error,
    );
  }
}
