import { NextRequest, NextResponse } from "next/server";
import { verifyAdminPasscode } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createBlockedDateSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!verifyAdminPasscode(request.headers.get("x-admin-passcode"))) {
    return NextResponse.json({ error: "관리자 권한이 필요합니다." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createBlockedDateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "입력값을 확인해 주세요." },
        { status: 400 }
      );
    }

    const blockedDate = await prisma.blockedDate.upsert({
      where: { date: parsed.data.date },
      update: {
        reason: parsed.data.reason,
        isClosedAllDay: parsed.data.isClosedAllDay,
      },
      create: {
        date: parsed.data.date,
        reason: parsed.data.reason,
        isClosedAllDay: parsed.data.isClosedAllDay,
      },
    });

    return NextResponse.json({ blockedDate }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/blocked-dates error:", error);
    return NextResponse.json(
      { error: "휴관일 등록 중 오류가 발생했습니다." },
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
      return NextResponse.json({ error: "올바른 휴관일 ID가 필요합니다." }, { status: 400 });
    }

    await prisma.blockedDate.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/admin/blocked-dates error:", error);
    return NextResponse.json(
      { error: "휴관일 해제 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
