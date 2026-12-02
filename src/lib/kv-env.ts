/** True when Vercel KV / Upstash env vars are present (required for `kv` from `@vercel/kv`). */
export function isKvConfigured(): boolean {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}
