import { NextRequest, NextResponse } from "next/server";
import { verifyAdminPasscode } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createNoticeSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!verifyAdminPasscode(request.headers.get("x-admin-passcode"))) {
    return NextResponse.json({ error: "관리자 권한이 필요합니다." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createNoticeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "공지 입력값을 확인해 주세요." },
        { status: 400 }
      );
    }

    const notice = await prisma.notice.create({
      data: parsed.data,
    });
    return NextResponse.json({ notice }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/notices error:", error);
    return NextResponse.json(
      { error: "공지사항 등록 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  if (!verifyAdminPasscode(request.headers.get("x-admin-passcode"))) {
    return NextResponse.json({ error: "관리자 권한이 필요합니다." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = Number(body.id);
    if (!Number.isInteger(id)) {
      return NextResponse.json({ error: "공지 ID가 필요합니다." }, { status: 400 });
    }
    const notice = await prisma.notice.update({
      where: { id },
      data: { isPinned: Boolean(body.isPinned) },
    });
    return NextResponse.json({ notice });
  } catch (error) {
    console.error("PATCH /api/admin/notices error:", error);
    return NextResponse.json(
      { error: "공지사항 수정 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  if (!verifyAdminPasscode(request.headers.get("x-admin-passcode"))) {
    return NextResponse.json({ error: "관리자 권한이 필요합니다." }, { status: 401 });
  }

  try {
    const id = Number(request.nextUrl.searchParams.get("id"));
    if (!Number.isInteger(id)) {
      return NextResponse.json({ error: "공지 ID가 필요합니다." }, { status: 400 });
    }
    await prisma.notice.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/admin/notices error:", error);
    return NextResponse.json(
      { error: "공지사항 삭제 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
