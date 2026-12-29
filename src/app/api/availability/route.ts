import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  buildDaySlots,
  getClosedDayLabel,
  getKstMonthString,
  getKstTodayString,
  getMonthDateStrings,
} from "@/lib/schedule";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const monthParam = request.nextUrl.searchParams.get("month");
    const month =
      monthParam && /^\d{4}-\d{2}$/.test(monthParam)
        ? monthParam
        : getKstMonthString();

    const dateStrings = getMonthDateStrings(month);
    const startDate = dateStrings[0];
    const endDate = dateStrings[dateStrings.length - 1];
    const today = getKstTodayString();

    const [reservations, blockedDates] = await Promise.all([
      prisma.reservation.findMany({
        where: {
          visitDate: { gte: startDate, lte: endDate },
          status: "CONFIRMED",
        },
        select: { visitDate: true, timeSlot: true, visitorCount: true },
      }),
      prisma.blockedDate.findMany({
        where: {
          date: { gte: startDate, lte: endDate },
        },
      }),
    ]);

    const blockedMap = new Map(blockedDates.map((b) => [b.date, b.reason]));
    const byDate = new Map<string, Map<string, number>>();

    for (const r of reservations) {
      if (!byDate.has(r.visitDate)) {
        byDate.set(r.visitDate, new Map());
      }
      const slotMap = byDate.get(r.visitDate)!;
      slotMap.set(r.timeSlot, (slotMap.get(r.timeSlot) ?? 0) + r.visitorCount);
    }

    const days = dateStrings.map((dateStr) => {
      const slotMap = byDate.get(dateStr) ?? new Map<string, number>();
      const blockedReason = blockedMap.get(dateStr) ?? null;
      const regularReason = getClosedDayLabel(dateStr);
      const closedReason = blockedReason ?? regularReason;
      const isPast = dateStr < today;
      const slots = buildDaySlots(dateStr, slotMap, blockedReason);
      const totalRemaining = isPast || closedReason ? 0 : slots.reduce((sum, s) => sum + s.remainingCount, 0);

      let dayStatus: "PAST" | "CLOSED" | "FULL" | "LIMITED" | "AVAILABLE" = "AVAILABLE";
      if (isPast) {
        dayStatus = "PAST";
      } else if (closedReason) {
        dayStatus = "CLOSED";
      } else if (totalRemaining === 0) {
        dayStatus = "FULL";
      } else if (totalRemaining <= 40) {
        dayStatus = "LIMITED";
      }

      return {
        date: dateStr,
        isPast,
        isClosed: Boolean(closedReason),
        closedReason,
        dayStatus,
        totalRemaining,
        slots,
      };
    });

    return NextResponse.json({
      month,
      today,
      days,
    });
  } catch (error) {
    console.error("GET /api/availability error:", error);
    return NextResponse.json(
      { error: "월간 예약 가능 현황을 불러오지 못했습니다." },
      { status: 500 }
    );
  }
}
