import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { TESTSCREEN_BASE, TESTSCREEN_COOKIE, isTestscreenAuthed } from "./lib/testscreen-auth";

const intlMiddleware = createMiddleware(routing);

// 試写ページ（/movie/testscreen）で、ログインなしでも開けるもの
const TESTSCREEN_PUBLIC = new Set([`${TESTSCREEN_BASE}/login.html`, `${TESTSCREEN_BASE}/api/login`]);

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 試写ページはパスワードで守る（言語の振り分けはしない）
  if (pathname === TESTSCREEN_BASE || pathname.startsWith(`${TESTSCREEN_BASE}/`)) {
    if (TESTSCREEN_PUBLIC.has(pathname)) return NextResponse.next();
    if (await isTestscreenAuthed(request.cookies.get(TESTSCREEN_COOKIE)?.value)) return NextResponse.next();
    if (pathname.startsWith(`${TESTSCREEN_BASE}/api/`)) {
      return new NextResponse("ログインが必要です", {
        status: 401,
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }
    return NextResponse.redirect(new URL(`${TESTSCREEN_BASE}/login.html`, request.url));
  }

  // それ以外は今までどおり
  return intlMiddleware(request);
}

export const config = {
  matcher: [
    "/((?!api|_next|_vercel|.*\\..*).*)",
    // 試写ページは画像・HTML も含めて全部確認する
    "/movie/testscreen",
    "/movie/testscreen/:path*",
  ],
};
