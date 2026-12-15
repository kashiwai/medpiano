// /movie/testscreen（試写ページ）のログイン判定
// Cookie には合言葉そのものではなく、TESTSCREEN_AUTH_SECRET による署名だけを入れる
export const TESTSCREEN_BASE = "/movie/testscreen";
export const TESTSCREEN_COOKIE = "testscreen_auth";
export const TESTSCREEN_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30日

const encoder = new TextEncoder();

export async function testscreenToken(): Promise<string | null> {
  const secret = process.env.TESTSCREEN_AUTH_SECRET;
  if (!secret) return null;
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode("testscreen-v1"));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

// 長さが同じなら一定時間で比べる
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function isTestscreenAuthed(cookieValue: string | undefined): Promise<boolean> {
  if (!cookieValue) return false;
  const expected = await testscreenToken();
  return expected !== null && safeEqual(cookieValue, expected);
}

export function testscreenCookie(value: string, maxAge: number): string {
  return `${TESTSCREEN_COOKIE}=${value}; Path=${TESTSCREEN_BASE}; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}
