import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const entryId = Number(id);
    if (!Number.isInteger(entryId)) {
      return NextResponse.json({ error: "올바르지 않은 방명록 번호입니다." }, { status: 400 });
    }

    const updated = await prisma.guestbook.update({
      where: { id: entryId },
      data: { amenCount: { increment: 1 } },
      select: { id: true, amenCount: true },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("POST /api/guestbook/[id]/amen error:", error);
    return NextResponse.json(
      { error: "공감 처리 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
