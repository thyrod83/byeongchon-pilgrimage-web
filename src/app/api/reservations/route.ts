import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  formatPhone,
  generateReservationCode,
  getClosedDayLabel,
  getKstTodayString,
} from "@/lib/schedule";
import { SLOT_CAPACITY } from "@/lib/site-config";
import { createReservationSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createReservationSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message || "입력값을 다시 확인해 주세요." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const today = getKstTodayString();

    if (data.visitDate < today) {
      return NextResponse.json(
        { error: "지난 날짜에는 예약할 수 없습니다." },
        { status: 400 }
      );
    }

    const regularClosed = getClosedDayLabel(data.visitDate);
    if (regularClosed) {
      return NextResponse.json(
        { error: `${regularClosed}으로 예약이 불가합니다.` },
        { status: 400 }
      );
    }

    const blocked = await prisma.blockedDate.findUnique({
      where: { date: data.visitDate },
    });
    if (blocked) {
      return NextResponse.json(
        { error: `해당 일자는 임시 휴관(${blocked.reason})으로 예약할 수 없습니다.` },
        { status: 400 }
      );
    }

    const created = await prisma.$transaction(async (tx) => {
      const existing = await tx.reservation.aggregate({
        where: {
          visitDate: data.visitDate,
          timeSlot: data.timeSlot,
          status: "CONFIRMED",
        },
        _sum: { visitorCount: true },
      });

      const bookedCount = existing._sum.visitorCount ?? 0;
      const remaining = SLOT_CAPACITY - bookedCount;

      if (data.visitorCount > remaining) {
        throw new Error(`CAPACITY_EXCEEDED:${remaining}`);
      }

      let code = generateReservationCode(data.visitDate);
      for (let i = 0; i < 5; i++) {
        const dup = await tx.reservation.findUnique({
          where: { reservationCode: code },
          select: { id: true },
        });
        if (!dup) break;
        code = generateReservationCode(data.visitDate);
      }

      return tx.reservation.create({
        data: {
          reservationCode: code,
          visitType: data.visitType,
          visitDate: data.visitDate,
          timeSlot: data.timeSlot,
          visitorCount: data.visitorCount,
          leaderName: data.leaderName,
          leaderPhone: formatPhone(data.leaderPhone),
          leaderEmail: data.leaderEmail || null,
          organization: data.organization || null,
          needDocent: data.needDocent,
          needWorshipRoom: data.visitType === "GROUP" ? data.needWorshipRoom : false,
          needCafeteria: data.visitType === "GROUP" ? data.needCafeteria : false,
          hasLargeBus: data.visitType === "GROUP" ? data.hasLargeBus : false,
          busCount: data.visitType === "GROUP" && data.hasLargeBus ? Math.max(1, data.busCount) : 0,
          prayerRequest: data.prayerRequest || null,
          status: "CONFIRMED",
        },
      });
    });

    return NextResponse.json({ reservation: created }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("CAPACITY_EXCEEDED:")) {
      const remaining = error.message.split(":")[1];
      return NextResponse.json(
        {
          error: `선택하신 시간대의 잔여 가능 인원(${remaining}명)을 초과했습니다. 인원 또는 시간대를 조정해 주세요.`,
        },
        { status: 409 }
      );
    }
    console.error("POST /api/reservations error:", error);
    return NextResponse.json(
      { error: "예약 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 500 }
    );
  }
}
