// /movie/testscreen（試写ページ）のログイン判定
// Cookie には合言葉そのものではなく、TESTSCREEN_AUTH_SECRET による署名だけを入れる
export const TESTSCREEN_BASE = "/movie/testscreen";
export const TESTSCREEN_COOKIE = "testscreen_auth";
export const TESTSCREEN_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30日

// 2本目の試写ページ（冤罪 全8話）。合言葉と署名の秘密は 1 本目と同じものを使い、
// ログインの記録（Cookie）はページごとに分ける（Path が別なので互いに送られない）
export const TESTSCREEN2_BASE = "/movie/testscreen02";
export const TESTSCREEN2_COOKIE = "testscreen02_auth";

// パスワードで守る試写ページの一覧（ミドルウェアが使う）
export const TESTSCREENS = [
  { base: TESTSCREEN_BASE, cookie: TESTSCREEN_COOKIE },
  { base: TESTSCREEN2_BASE, cookie: TESTSCREEN2_COOKIE },
] as const;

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

export function testscreenCookie(
  value: string,
  maxAge: number,
  base: string = TESTSCREEN_BASE,
  name: string = TESTSCREEN_COOKIE,
): string {
  return `${name}=${value}; Path=${base}; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}
