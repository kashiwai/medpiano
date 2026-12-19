// 試写ページ 2（冤罪 全8話）のログイン。パスワードは 1 本目と同じ環境変数 TESTSCREEN_PASSWORD を使う
import {
  TESTSCREEN2_BASE,
  TESTSCREEN2_COOKIE,
  TESTSCREEN_COOKIE_MAX_AGE,
  safeEqual,
  testscreenCookie,
  testscreenToken,
} from "@/lib/testscreen-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const form = await request.formData().catch(() => null);
  const input = form ? String(form.get("password") ?? "") : "";
  const password = process.env.TESTSCREEN_PASSWORD ?? "";
  const token = await testscreenToken();

  if (!password || !token) {
    return new Response("サーバーの設定が完了していません。管理者に連絡してください。", {
      status: 500,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  if (!safeEqual(input, password)) {
    // 総当たりを遅らせる
    await new Promise((resolve) => setTimeout(resolve, 800));
    return new Response(null, { status: 303, headers: { location: `${TESTSCREEN2_BASE}/login.html?error=1` } });
  }

  return new Response(null, {
    status: 303,
    headers: {
      location: `${TESTSCREEN2_BASE}/`,
      "set-cookie": testscreenCookie(token, TESTSCREEN_COOKIE_MAX_AGE, TESTSCREEN2_BASE, TESTSCREEN2_COOKIE),
    },
  });
}
