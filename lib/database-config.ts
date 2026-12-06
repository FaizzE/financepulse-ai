/** Give Neon's sleeping compute time to start, without changing credentials. */
export function databaseUrlWithTimeouts(
  value: string | undefined,
): string | undefined {
  if (!value) return value;
  try {
    const url = new URL(value);
    if (!url.hostname.endsWith(".neon.tech")) return value;
    if (!url.searchParams.has("connect_timeout"))
      url.searchParams.set("connect_timeout", "15");
    if (!url.searchParams.has("pool_timeout"))
      url.searchParams.set("pool_timeout", "15");
    return url.toString();
  } catch {
    // Let Prisma report an invalid connection string through its normal errors.
    return value;
  }
}
