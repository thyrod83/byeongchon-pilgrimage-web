import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const reviewId = Number(id);
    if (!Number.isInteger(reviewId)) {
      return NextResponse.json({ error: "올바르지 않은 후기 번호입니다." }, { status: 400 });
    }

    const updated = await prisma.review.update({
      where: { id: reviewId },
      data: { amenCount: { increment: 1 } },
      select: { id: true, amenCount: true },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("POST /api/reviews/[id]/amen error:", error);
    return NextResponse.json(
      { error: "공감 처리에 실패했습니다." },
      { status: 500 }
    );
  }
}
