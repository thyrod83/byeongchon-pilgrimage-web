import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatPhone, normalizePhone } from "@/lib/schedule";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const code = request.nextUrl.searchParams.get("code")?.trim().toUpperCase();
    const name = request.nextUrl.searchParams.get("name")?.trim();
    const phone = request.nextUrl.searchParams.get("phone")?.trim();

    if (code) {
      const reservation = await prisma.reservation.findUnique({
        where: { reservationCode: code },
      });
      if (!reservation) {
        return NextResponse.json(
          { error: "일치하는 예약 번호를 찾을 수 없습니다." },
          { status: 404 }
        );
      }
      return NextResponse.json({ reservations: [reservation] });
    }

    if (name && phone) {
      const normalized = normalizePhone(phone);
      const formatted = formatPhone(phone);
      const candidates = await prisma.reservation.findMany({
        where: {
          leaderName: name,
          OR: [{ leaderPhone: formatted }, { leaderPhone: normalized }, { leaderPhone: phone }],
        },
        orderBy: [{ visitDate: "desc" }, { createdAt: "desc" }],
      });

      if (candidates.length === 0) {
        return NextResponse.json(
          { error: "입력하신 성함과 휴대폰 번호로 등록된 예약을 찾을 수 없습니다." },
          { status: 404 }
        );
      }

      return NextResponse.json({ reservations: candidates });
    }

    return NextResponse.json(
      { error: "예약 번호 또는 대표자 성함과 휴대폰 번호를 입력해 주세요." },
      { status: 400 }
    );
  } catch (error) {
    console.error("GET /api/reservations/lookup error:", error);
    return NextResponse.json(
      { error: "예약 조회 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
