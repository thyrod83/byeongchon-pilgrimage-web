import { NextRequest, NextResponse } from "next/server";
import { verifyAdminPasscode } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addDays, getKstTodayString } from "@/lib/schedule";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const passcode = request.headers.get("x-admin-passcode");
  if (!verifyAdminPasscode(passcode)) {
    return NextResponse.json(
      { error: "관리자 인증 코드가 올바르지 않습니다." },
      { status: 401 }
    );
  }

  try {
    const today = getKstTodayString();
    const inSevenDays = addDays(today, 7);

    const [reservations, blockedDates, notices, reviewCount, guestbookCount] =
      await Promise.all([
        prisma.reservation.findMany({
          orderBy: [{ visitDate: "asc" }, { timeSlot: "asc" }, { createdAt: "desc" }],
          take: 200,
        }),
        prisma.blockedDate.findMany({
          orderBy: { date: "asc" },
        }),
        prisma.notice.findMany({
          orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
        }),
        prisma.review.count(),
        prisma.guestbook.count(),
      ]);

    const confirmed = reservations.filter((r) => r.status === "CONFIRMED");
    const todayVisitors = confirmed
      .filter((r) => r.visitDate === today)
      .reduce((sum, r) => sum + r.visitorCount, 0);
    const upcoming7dVisitors = confirmed
      .filter((r) => r.visitDate >= today && r.visitDate <= inSevenDays)
      .reduce((sum, r) => sum + r.visitorCount, 0);
    const upcomingGroupCount = confirmed.filter(
      (r) => r.visitDate >= today && r.visitType === "GROUP"
    ).length;

    return NextResponse.json({
      today,
      stats: {
        todayVisitors,
        upcoming7dVisitors,
        upcomingGroupCount,
        totalConfirmedReservations: confirmed.length,
        reviewCount,
        guestbookCount,
      },
      reservations,
      blockedDates,
      notices,
    });
  } catch (error) {
    console.error("GET /api/admin/overview error:", error);
    return NextResponse.json(
      { error: "관리자 현황 데이터를 불러오지 못했습니다." },
      { status: 500 }
    );
  }
}
