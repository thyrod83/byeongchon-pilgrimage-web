import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getClosedDayLabel, getKstTodayString } from "@/lib/schedule";
import { SLOT_CAPACITY } from "@/lib/site-config";
import { updateReservationSchema } from "@/lib/validation";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const reservationCode = code.trim().toUpperCase();
    const body = await request.json();
    const parsed = updateReservationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "요청 형식이 올바르지 않습니다." },
        { status: 400 }
      );
    }

    const existing = await prisma.reservation.findUnique({
      where: { reservationCode },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "해당 예약을 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    const data = parsed.data;

    if (data.action === "CANCEL") {
      const updated = await prisma.reservation.update({
        where: { reservationCode },
        data: {
          status: "CANCELLED",
          cancelReason: data.cancelReason || "순례객 직접 취소",
        },
      });
      return NextResponse.json({ reservation: updated });
    }

    if (existing.status === "CANCELLED") {
      return NextResponse.json(
        { error: "이미 취소된 예약은 변경할 수 없습니다. 새 예약을 진행해 주세요." },
        { status: 400 }
      );
    }

    const nextDate = data.visitDate ?? existing.visitDate;
    const nextSlot = data.timeSlot ?? existing.timeSlot;
    const nextCount = data.visitorCount ?? existing.visitorCount;
    const today = getKstTodayString();

    if (nextDate < today) {
      return NextResponse.json(
        { error: "지난 날짜로는 변경할 수 없습니다." },
        { status: 400 }
      );
    }

    const regularClosed = getClosedDayLabel(nextDate);
    if (regularClosed) {
      return NextResponse.json(
        { error: `${regularClosed}으로는 변경할 수 없습니다.` },
        { status: 400 }
      );
    }

    const blocked = await prisma.blockedDate.findUnique({
      where: { date: nextDate },
    });
    if (blocked) {
      return NextResponse.json(
        { error: `해당 날짜는 휴관일(${blocked.reason})입니다.` },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const otherBookings = await tx.reservation.aggregate({
        where: {
          visitDate: nextDate,
          timeSlot: nextSlot,
          status: "CONFIRMED",
          NOT: { id: existing.id },
        },
        _sum: { visitorCount: true },
      });

      const bookedOthers = otherBookings._sum.visitorCount ?? 0;
      const remaining = SLOT_CAPACITY - bookedOthers;
      if (nextCount > remaining) {
        throw new Error(`CAPACITY_EXCEEDED:${remaining}`);
      }

      return tx.reservation.update({
        where: { reservationCode },
        data: {
          visitDate: nextDate,
          timeSlot: nextSlot,
          visitorCount: nextCount,
          organization:
            data.organization !== undefined ? data.organization || null : existing.organization,
          needDocent: data.needDocent ?? existing.needDocent,
          needWorshipRoom:
            existing.visitType === "GROUP"
              ? (data.needWorshipRoom ?? existing.needWorshipRoom)
              : false,
          needCafeteria:
            existing.visitType === "GROUP"
              ? (data.needCafeteria ?? existing.needCafeteria)
              : false,
          hasLargeBus:
            existing.visitType === "GROUP"
              ? (data.hasLargeBus ?? existing.hasLargeBus)
              : false,
          busCount:
            existing.visitType === "GROUP"
              ? (data.hasLargeBus ?? existing.hasLargeBus)
                ? Math.max(1, data.busCount ?? existing.busCount)
                : 0
              : 0,
          prayerRequest:
            data.prayerRequest !== undefined ? data.prayerRequest || null : existing.prayerRequest,
        },
      });
    });

    return NextResponse.json({ reservation: updated });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("CAPACITY_EXCEEDED:")) {
      const remaining = error.message.split(":")[1];
      return NextResponse.json(
        { error: `변경하려는 시간대의 최대 가능 인원(${remaining}명)을 초과했습니다.` },
        { status: 409 }
      );
    }
    console.error("PATCH /api/reservations/[code] error:", error);
    return NextResponse.json(
      { error: "예약 변경 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
