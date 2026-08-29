function requiredPublicUrl(
  value: string | undefined,
  name: string,
  developmentFallback: string,
): string {
  if (value) {
    return value.replace(/\/$/, "");
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(`${name} is required for a production build.`);
  }

  return developmentFallback;
}

export const env = {
  apiUrl: requiredPublicUrl(
    process.env.NEXT_PUBLIC_API_URL,
    "NEXT_PUBLIC_API_URL",
    "http://localhost:8081",
  ),
} as const;