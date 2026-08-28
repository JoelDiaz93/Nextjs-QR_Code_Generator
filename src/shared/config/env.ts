function requiredPublicUrl(name: string, developmentFallback: string): string {
  const value = process.env[name];
  if (value) return value.replace(/\/$/, "");

  if (process.env.NODE_ENV === "production") {
    throw new Error(`${name} is required for a production build.`);
  }

  return developmentFallback;
}

export const env = {
  apiUrl: requiredPublicUrl("NEXT_PUBLIC_API_URL", "http://localhost:8081"),
} as const;
