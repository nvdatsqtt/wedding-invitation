import fs from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";

const UPLOADS_DIR = path.join(process.cwd(), "data", "uploads");

const MIME_MAP: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
};

/**
 * GET /api/media/[filename] — Phục vụ tệp ảnh hoặc nhạc nền đã tải lên trong chế độ lưu cục bộ.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  // Chống path traversal bằng cách chỉ lấy tên tệp gốc và đối chiếu ký tự an toàn
  const safeName = path.basename(filename);
  if (!/^[a-zA-Z0-9._-]+$/.test(safeName)) {
    return NextResponse.json({ error: "Tên tệp không hợp lệ" }, { status: 400 });
  }

  const ext = path.extname(safeName).toLowerCase();
  const contentType = MIME_MAP[ext];
  if (!contentType) {
    return NextResponse.json({ error: "Định dạng không hỗ trợ" }, { status: 400 });
  }

  try {
    const filePath = path.join(UPLOADS_DIR, safeName);
    const fileBuffer = await fs.readFile(filePath);
    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Không tìm thấy tệp" }, { status: 404 });
  }
}
