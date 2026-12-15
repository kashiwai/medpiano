// ログイン済みの人にだけ、非公開ストレージの動画へ数時間有効な再生リンクを渡す
import { issueSignedToken, presignUrl } from "@vercel/blob";
import { cookies } from "next/headers";
import { TESTSCREEN_COOKIE, isTestscreenAuthed } from "@/lib/testscreen-auth";

export const dynamic = "force-dynamic";

// 再生ページの一覧と同じ並び
const FILES = [
  "videos/ep01.mp4", "videos/ep02.mp4", "videos/ep03.mp4", "videos/ep04.mp4", "videos/ep05.mp4",
  "videos/ep06.mp4", "videos/ep07.mp4", "videos/ep08.mp4", "videos/ep09.mp4", "videos/ep10.mp4",
  "videos/ending.mp4",
] as const;

const text = (body: string, status: number): Response =>
  new Response(body, { status, headers: { "content-type": "text/plain; charset=utf-8" } });

export async function GET(request: Request): Promise<Response> {
  const store = await cookies();
  if (!(await isTestscreenAuthed(store.get(TESTSCREEN_COOKIE)?.value))) {
    return text("ログインが必要です", 401);
  }
  const index = Number(new URL(request.url).searchParams.get("i"));
  const pathname = Number.isInteger(index) ? FILES[index] : undefined;
  if (!pathname) return text("動画が見つかりません", 404);

  const token = process.env.TESTSCREEN_READ_WRITE_TOKEN;
  if (!token) return text("サーバーの設定が完了していません。管理者に連絡してください。", 500);

  try {
    const validUntil = Date.now() + 4 * 60 * 60 * 1000; // 4時間
    const signed = await issueSignedToken({ token, pathname, operations: ["get"], validUntil });
    const { presignedUrl } = await presignUrl(signed, { operation: "get", pathname, access: "private", validUntil });
    return new Response(null, { status: 302, headers: { location: presignedUrl, "cache-control": "private, no-store" } });
  } catch (error) {
    console.error("testscreen presign failed", error);
    return text("動画の準備に失敗しました。時間をおいて再度お試しください。", 502);
  }
}
