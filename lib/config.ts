export const APP_NAME = "ANTISTAGNANT";
export const APP_TAGLINE = "The operating system for human excellence.";
export const APP_BELIEF =
  "The greatest threat to human potential is not failure. It is stagnation.";

export const SESSION_COOKIE = "as_session";

export function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  if (!url || !key) return false;
  if (url.includes("your-project")) return false;
  return url.includes("supabase.co") || url.includes("localhost") || url.includes("127.0.0.1");
}

export function isOpenAIConfigured() {
  const key = process.env.OPENAI_API_KEY?.trim() ?? "";
  return Boolean(key) && !key.includes("your-openai-key");
}
