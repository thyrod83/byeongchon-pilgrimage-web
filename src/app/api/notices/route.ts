import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const notices = await prisma.notice.findMany({
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ notices });
  } catch (error) {
    console.error("GET /api/notices error:", error);
    return NextResponse.json(
      { error: "공지사항을 불러오지 못했습니다." },
      { status: 500 }
    );
  }
}
