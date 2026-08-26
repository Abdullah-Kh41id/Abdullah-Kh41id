export const APP_NAME = "ANTISTAGNANT";
export const APP_TAGLINE = "The operating system for human excellence.";
export const APP_BELIEF =
  "The greatest threat to human potential is not failure. It is stagnation.";
export const APP_CREED = "I am becoming the person I was meant to become.";
export const APP_DESCRIPTION =
  "ANTISTAGNANT is a movement and an AI-powered operating system for human excellence. Mind, body, and spirit. Brotherhood. The objective is not productivity. The objective is transformation.";
export const APP_STEWARD_EMAIL = "steward@antistagnant.com";

export const SESSION_COOKIE = "as_session";

export function siteUrl() {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (raw) {
    try {
      return new URL(raw).origin;
    } catch {
      /* fall through */
    }
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "https://antistagnant.com";
}

/**
 * Project URL only (origin). A common misconfig is pasting the REST
 * endpoint (`https://xxx.supabase.co/rest/v1`) which makes Auth request
 * `/rest/v1/auth/v1/...` and fail with "Invalid path specified in request URL".
 */
export function resolvedSupabaseUrl(raw?: string | null): string | null {
  const url = raw?.trim();
  if (!url || url.includes("your-project")) return null;
  try {
    const parsed = new URL(url);
    const local =
      parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
    if (!local && !parsed.hostname.endsWith(".supabase.co")) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

export function isSupabaseConfigured() {
  const url = resolvedSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  return Boolean(url && key);
}

export function isOpenAIConfigured() {
  const key = process.env.OPENAI_API_KEY?.trim() ?? "";
  return Boolean(key) && !key.includes("your-openai-key");
}
