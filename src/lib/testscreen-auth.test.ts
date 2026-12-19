import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  TESTSCREEN2_BASE,
  TESTSCREEN2_COOKIE,
  TESTSCREENS,
  TESTSCREEN_BASE,
  TESTSCREEN_COOKIE,
  isTestscreenAuthed,
  safeEqual,
  testscreenCookie,
  testscreenToken,
} from "./testscreen-auth";

describe("testscreen-auth", () => {
  const original = process.env.TESTSCREEN_AUTH_SECRET;
  beforeEach(() => {
    process.env.TESTSCREEN_AUTH_SECRET = "test-secret-for-unit-test";
  });
  afterEach(() => {
    process.env.TESTSCREEN_AUTH_SECRET = original;
  });

  it("safeEqual は同じ文字列だけ true を返す", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
    expect(safeEqual("", "")).toBe(true);
  });

  it("署名は秘密の値から毎回同じ 64 桁の16進数になる", async () => {
    const a = await testscreenToken();
    const b = await testscreenToken();
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(a).toBe(b);
  });

  it("秘密の値が変わると署名も変わる", async () => {
    const a = await testscreenToken();
    process.env.TESTSCREEN_AUTH_SECRET = "another-secret";
    const b = await testscreenToken();
    expect(a).not.toBe(b);
  });

  it("秘密の値が未設定なら署名を作らず、誰もログイン扱いにしない", async () => {
    delete process.env.TESTSCREEN_AUTH_SECRET;
    expect(await testscreenToken()).toBeNull();
    expect(await isTestscreenAuthed("anything")).toBe(false);
  });

  it("正しい署名の Cookie だけログイン扱いにする", async () => {
    const token = await testscreenToken();
    expect(await isTestscreenAuthed(token ?? undefined)).toBe(true);
    expect(await isTestscreenAuthed(undefined)).toBe(false);
    expect(await isTestscreenAuthed("")).toBe(false);
    expect(await isTestscreenAuthed("0".repeat(64))).toBe(false);
  });

  it("Cookie は試写ページの中だけで有効、HttpOnly・Secure 付き", () => {
    const cookie = testscreenCookie("abc", 60);
    expect(cookie).toContain(`${TESTSCREEN_COOKIE}=abc`);
    expect(cookie).toContain(`Path=${TESTSCREEN_BASE}`);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("SameSite=Lax");
    expect(testscreenCookie("", 0)).toContain("Max-Age=0");
  });

  it("試写ページ 2 の Cookie は 2 のページの中だけで有効で、1 本目とは名前も範囲も別", () => {
    const cookie = testscreenCookie("abc", 60, TESTSCREEN2_BASE, TESTSCREEN2_COOKIE);
    expect(cookie).toContain(`${TESTSCREEN2_COOKIE}=abc`);
    expect(cookie).toContain(`Path=${TESTSCREEN2_BASE}`);
    expect(cookie).toContain("HttpOnly");
    expect(TESTSCREEN2_COOKIE).not.toBe(TESTSCREEN_COOKIE);
    expect(TESTSCREEN2_BASE.startsWith(`${TESTSCREEN_BASE}/`)).toBe(false);
  });

  it("パスワードで守るページの一覧に 1 本目と 2 本目が入っている", () => {
    expect(TESTSCREENS.map((s) => s.base)).toEqual([TESTSCREEN_BASE, TESTSCREEN2_BASE]);
  });
});
