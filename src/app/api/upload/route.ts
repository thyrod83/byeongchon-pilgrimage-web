import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const MAX_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_INLINE_BYTES = 1.5 * 1024 * 1024; // 1.5MB for serverless DB-persisted data URLs

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "업로드할 이미지 파일이 없습니다." }, { status: 400 });
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "JPG, PNG, WebP 형식의 이미지 파일만 첨부할 수 있습니다." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "이미지 용량은 5MB 이하만 업로드할 수 있습니다." },
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const useInlineStorage =
      process.env.VERCEL === "1" || process.env.STORAGE_MODE === "inline";

    if (useInlineStorage) {
      if (bytes.byteLength > MAX_INLINE_BYTES) {
        return NextResponse.json(
          { error: "웹 업로드 이미지가 너무 큽니다. 더 작은 이미지를 선택해 주세요." },
          { status: 400 }
        );
      }
      const dataUrl = `data:${file.type};base64,${bytes.toString("base64")}`;
      return NextResponse.json({ url: dataUrl }, { status: 201 });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });

    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    await fs.writeFile(path.join(uploadDir, filename), bytes);

    return NextResponse.json({ url: `/uploads/${filename}` }, { status: 201 });
  } catch (error) {
    console.error("POST /api/upload error:", error);
    return NextResponse.json(
      { error: "이미지 업로드 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
