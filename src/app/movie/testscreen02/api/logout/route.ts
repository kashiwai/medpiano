// 試写ページ 2 のログアウト
import { TESTSCREEN2_BASE, TESTSCREEN2_COOKIE, testscreenCookie } from "@/lib/testscreen-auth";

export const dynamic = "force-dynamic";

export function GET(): Response {
  return new Response(null, {
    status: 303,
    headers: {
      location: `${TESTSCREEN2_BASE}/login.html`,
      "set-cookie": testscreenCookie("", 0, TESTSCREEN2_BASE, TESTSCREEN2_COOKIE),
    },
  });
}
