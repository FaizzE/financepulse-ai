/** Log useful diagnostics without inspecting third-party error stacks or query arguments. */
export function logServerError(operation: string, error: unknown): void {
  const details: { name: string; code?: string; status?: number } = {
    name: "UnknownError",
  };
  if (typeof error === "object" && error !== null) {
    if ("name" in error && typeof error.name === "string")
      details.name = error.name;
    if ("code" in error && typeof error.code === "string")
      details.code = error.code;
    if ("status" in error && typeof error.status === "number")
      details.status = error.status;
  }
  console.error(operation, details);
}
