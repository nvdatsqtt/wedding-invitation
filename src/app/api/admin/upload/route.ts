import { NextRequest, NextResponse } from "next/server";
import { isAdminRequestAuthenticated } from "@/lib/auth";
import { uploadMediaFile } from "@/lib/repository";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_AUDIO_BYTES = 12 * 1024 * 1024; // 12MB

const ALLOWED_EXTENSIONS: Record<string, { ext: string; maxBytes: number }> = {
  "image/jpeg": { ext: "jpg", maxBytes: MAX_IMAGE_BYTES },
  "image/jpg": { ext: "jpg", maxBytes: MAX_IMAGE_BYTES },
  "image/png": { ext: "png", maxBytes: MAX_IMAGE_BYTES },
  "image/webp": { ext: "webp", maxBytes: MAX_IMAGE_BYTES },
  "audio/mpeg": { ext: "mp3", maxBytes: MAX_AUDIO_BYTES },
  "audio/mp3": { ext: "mp3", maxBytes: MAX_AUDIO_BYTES },
};

/**
 * POST /api/admin/upload — Tải ảnh cưới, ảnh QR hoặc nhạc nền MP3 từ Admin.
 */
export async function POST(request: NextRequest) {
  if (!(await isAdminRequestAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "gallery");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Vui lòng chọn tệp để tải lên" },
        { status: 400 }
      );
    }

    const rule = ALLOWED_EXTENSIONS[file.type.toLowerCase()];
    if (!rule) {
      return NextResponse.json(
        {
          error:
            "Chỉ hỗ trợ ảnh JPEG, PNG, WebP (<= 5MB) hoặc nhạc MP3 (<= 12MB).",
        },
        { status: 400 }
      );
    }

    if (file.size > rule.maxBytes) {
      const limitMb = Math.round(rule.maxBytes / (1024 * 1024));
      return NextResponse.json(
        { error: `Dung lượng tệp vượt quá giới hạn ${limitMb}MB.` },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const url = await uploadMediaFile({
      buffer: Buffer.from(arrayBuffer),
      contentType: file.type,
      extension: rule.ext,
      folder,
    });

    return NextResponse.json({ url }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Tải tệp lên thất bại",
      },
      { status: 500 }
    );
  }
}
