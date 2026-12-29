import { NextRequest, NextResponse } from "next/server";
import { hashPassword, verifyAdminPasscode } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const reviewId = Number(id);
    if (!Number.isInteger(reviewId)) {
      return NextResponse.json({ error: "올바르지 않은 후기 번호입니다." }, { status: 400 });
    }

    const adminPasscode = request.headers.get("x-admin-passcode");
    const isAdmin = verifyAdminPasscode(adminPasscode);

    const existing = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!existing) {
      return NextResponse.json({ error: "해당 후기를 찾을 수 없습니다." }, { status: 404 });
    }

    if (!isAdmin) {
      const body = await request.json().catch(() => ({}));
      const password = typeof body.password === "string" ? body.password : "";
      if (!password || hashPassword(password) !== existing.passwordHash) {
        return NextResponse.json(
          { error: "작성 시 입력한 비밀번호가 일치하지 않습니다." },
          { status: 403 }
        );
      }
    }

    await prisma.review.delete({ where: { id: reviewId } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/reviews/[id] error:", error);
    return NextResponse.json(
      { error: "후기 삭제 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
