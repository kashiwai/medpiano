// 試写ページのログアウト
import { TESTSCREEN_BASE, testscreenCookie } from "@/lib/testscreen-auth";

export const dynamic = "force-dynamic";

export function GET(): Response {
  return new Response(null, {
    status: 303,
    headers: { location: `${TESTSCREEN_BASE}/login.html`, "set-cookie": testscreenCookie("", 0) },
  });
}
