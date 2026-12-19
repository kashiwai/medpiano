import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { TESTSCREENS, isTestscreenAuthed } from "./lib/testscreen-auth";

const intlMiddleware = createMiddleware(routing);

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 試写ページはパスワードで守る（言語の振り分けはしない）。ログイン画面とログインの受付だけは誰でも開ける
  for (const { base, cookie } of TESTSCREENS) {
    if (pathname !== base && !pathname.startsWith(`${base}/`)) continue;
    if (pathname === `${base}/login.html` || pathname === `${base}/api/login`) return NextResponse.next();
    if (await isTestscreenAuthed(request.cookies.get(cookie)?.value)) return NextResponse.next();
    if (pathname.startsWith(`${base}/api/`)) {
      return new NextResponse("ログインが必要です", {
        status: 401,
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }
    return NextResponse.redirect(new URL(`${base}/login.html`, request.url));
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
    "/movie/testscreen02",
    "/movie/testscreen02/:path*",
  ],
};
