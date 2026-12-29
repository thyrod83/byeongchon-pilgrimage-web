import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  addDays,
  buildDaySlots,
  formatKoreanDate,
  getClosedDayLabel,
  getKstTodayString,
} from "@/lib/schedule";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const today = getKstTodayString();
    const lookaheadDates = Array.from({ length: 7 }, (_, i) => addDays(today, i));

    const [reservations, blockedDates] = await Promise.all([
      prisma.reservation.findMany({
        where: {
          visitDate: { in: lookaheadDates },
          status: "CONFIRMED",
        },
        select: { visitDate: true, timeSlot: true, visitorCount: true },
      }),
      prisma.blockedDate.findMany({
        where: { date: { in: lookaheadDates } },
      }),
    ]);

    const blockedMap = new Map(blockedDates.map((b) => [b.date, b.reason]));

    const buildSummary = (dateStr: string) => {
      const slotMap = new Map<string, number>();
      for (const r of reservations) {
        if (r.visitDate === dateStr) {
          slotMap.set(r.timeSlot, (slotMap.get(r.timeSlot) ?? 0) + r.visitorCount);
        }
      }
      const blockedReason = blockedMap.get(dateStr) ?? null;
      const regularReason = getClosedDayLabel(dateStr);
      const closedReason = blockedReason ?? regularReason;
      const slots = buildDaySlots(dateStr, slotMap, blockedReason);
      const totalRemaining = slots.reduce((sum, s) => sum + s.remainingCount, 0);
      const totalBooked = slots.reduce((sum, s) => sum + s.bookedCount, 0);

      return {
        date: dateStr,
        koreanDate: formatKoreanDate(dateStr),
        isClosed: Boolean(closedReason),
        closedReason,
        docentAvailable: !closedReason && totalRemaining > 0,
        totalRemaining,
        totalBooked,
        slots,
      };
    };

    const todaySummary = buildSummary(today);
    let nextOpenSummary = null;
    if (todaySummary.isClosed) {
      for (let i = 1; i < lookaheadDates.length; i++) {
        const candidate = buildSummary(lookaheadDates[i]);
        if (!candidate.isClosed) {
          nextOpenSummary = candidate;
          break;
        }
      }
    }

    return NextResponse.json({
      today: todaySummary,
      nextOpen: nextOpenSummary,
    });
  } catch (error) {
    console.error("GET /api/availability/today error:", error);
    return NextResponse.json(
      { error: "오늘의 방문 현황을 불러오지 못했습니다." },
      { status: 500 }
    );
  }
}
