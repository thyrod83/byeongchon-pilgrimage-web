import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createGuestbookSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const entries = await prisma.guestbook.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
    });
    return NextResponse.json({ entries });
  } catch (error) {
    console.error("GET /api/guestbook error:", error);
    return NextResponse.json(
      { error: "방명록을 불러오지 못했습니다." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createGuestbookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "입력값을 확인해 주세요." },
        { status: 400 }
      );
    }

    const entry = await prisma.guestbook.create({
      data: {
        authorName: parsed.data.authorName,
        organization: parsed.data.organization || null,
        message: parsed.data.message,
      },
    });

    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    console.error("POST /api/guestbook error:", error);
    return NextResponse.json(
      { error: "방명록 등록 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
