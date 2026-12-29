import type { Metadata } from "next";
import { Suspense } from "react";
import { ReservationClient } from "@/components/reservation/ReservationClient";
import { getKstMonthString } from "@/lib/schedule";

export const metadata: Metadata = {
  title: "순교지 방문 예약",
  description: "병촌성결교회 66인 순교기념관 개인 및 교회 단체 방문 실시간 예약, 조회, 변경 및 취소",
};

export const dynamic = "force-dynamic";

export default function ReservationPage() {
  const initialMonth = getKstMonthString();

  return (
    <div>
      <section className="bg-surface border-b border-stone-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-bronze mb-3">
            03 · RESERVATION
          </p>
          <h1 className="font-serif-kr text-3xl sm:text-4xl font-semibold text-ink">
            순교지 방문 예약
          </h1>
          <p className="mt-3 text-base sm:text-lg text-ink-secondary max-w-2xl leading-relaxed">
            날짜와 시간대별 실시간 예약 가능 인원을 확인하고 간편하게 방문을 신청하실 수 있습니다.
            예약 후에는 예약 번호 또는 휴대폰 번호로 언제든 조회·변경·취소가 가능합니다.
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="max-w-6xl mx-auto px-4 py-16 text-center text-ink-muted">
            예약 화면을 불러오는 중입니다...
          </div>
        }
      >
        <ReservationClient initialMonth={initialMonth} />
      </Suspense>
    </div>
  );
}
