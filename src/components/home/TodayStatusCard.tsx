"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Info,
  Users,
} from "lucide-react";

interface SlotItem {
  timeSlot: string;
  label: string;
  period: string;
  capacity: number;
  bookedCount: number;
  remainingCount: number;
  status: "AVAILABLE" | "LIMITED" | "FULL" | "CLOSED";
  docentAvailable: boolean;
}

interface DaySummary {
  date: string;
  koreanDate: string;
  isClosed: boolean;
  closedReason: string | null;
  docentAvailable: boolean;
  totalRemaining: number;
  totalBooked: number;
  slots: SlotItem[];
}

interface TodayApiResponse {
  today: DaySummary;
  nextOpen: DaySummary | null;
}

export function TodayStatusCard({ initialData }: { initialData: TodayApiResponse }) {
  const [data, setData] = useState<TodayApiResponse>(initialData);

  useEffect(() => {
    fetch("/api/availability/today", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((fresh) => {
        if (fresh?.today) setData(fresh);
      })
      .catch(() => {});
  }, []);

  const displayDay = data.today.isClosed && data.nextOpen ? data.nextOpen : data.today;
  const showingNextOpen = data.today.isClosed && Boolean(data.nextOpen);

  return (
    <section className="relative z-10 -mt-12 sm:-mt-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-2xl border border-stone-border shadow-[0_14px_40px_rgba(31,29,26,0.08)] p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-stone-border">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-bronze">
                <CalendarClock className="w-4 h-4" />
                오늘의 방문 현황
              </span>
              {data.today.isClosed ? (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-burgundy-soft text-burgundy">
                  오늘 휴관 · {data.today.closedReason}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-olive-soft text-olive">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  정상 운영 중 · 해설 안내 가능
                </span>
              )}
            </div>
            <h2 className="font-serif-kr text-xl sm:text-2xl font-semibold text-ink">
              {data.today.koreanDate}
              {showingNextOpen && (
                <span className="text-sm sm:text-base font-sans font-normal text-ink-muted ml-2">
                  (다음 운영일: {displayDay.koreanDate} 기준)
                </span>
              )}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface text-sm text-ink-secondary">
              <Users className="w-4 h-4 text-olive" />
              <span>
                잔여 예약 가능{" "}
                <strong className="text-olive font-semibold">
                  {displayDay.totalRemaining}명
                </strong>
              </span>
            </div>
            <Link
              href={`/reservation?date=${displayDay.date}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-olive text-white text-sm font-medium hover:bg-olive-dark transition-colors"
            >
              이 날짜로 예약하기
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="pt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {displayDay.slots.map((slot) => {
            const isFull = slot.status === "FULL" || slot.status === "CLOSED";
            const isLimited = slot.status === "LIMITED";
            return (
              <Link
                key={slot.timeSlot}
                href={
                  isFull
                    ? "/reservation"
                    : `/reservation?date=${displayDay.date}&slot=${slot.timeSlot}`
                }
                className={`group rounded-xl border p-4 transition-all ${
                  isFull
                    ? "bg-surface/70 border-stone-border opacity-75"
                    : "bg-canvas/70 border-stone-border hover:border-olive hover:bg-white hover:shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-medium text-ink-muted">{slot.period}</span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      isFull
                        ? "bg-stone-border/70 text-ink-muted"
                        : isLimited
                          ? "bg-burgundy-soft text-burgundy"
                          : "bg-olive-soft text-olive"
                    }`}
                  >
                    {slot.status === "CLOSED"
                      ? "휴관"
                      : slot.status === "FULL"
                        ? "마감"
                        : isLimited
                          ? "마감 임박"
                          : "예약 가능"}
                  </span>
                </div>
                <p className="flex items-center gap-1.5 font-semibold text-base sm:text-lg text-ink">
                  <Clock className="w-4 h-4 text-bronze shrink-0" />
                  {slot.label}
                </p>
                <p className="mt-1.5 text-xs text-ink-muted">
                  잔여 <strong className="text-ink font-semibold">{slot.remainingCount}명</strong> /{" "}
                  {slot.capacity}명
                </p>
              </Link>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
          <p className="inline-flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-bronze shrink-0" />
            안내 시간: 화요일~토요일 오전 9:00 ~ 오후 5:00 (주일·월요일 휴관) · 10인 이상 단체 및 해설사 동행 방문은 사전 예약을 권장합니다.
          </p>
          <Link href="/guide" className="text-olive font-medium hover:underline">
            관람 코스 및 휴관 안내 보기 →
          </Link>
        </div>
      </div>
    </section>
  );
}
