"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Bus,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  MapPin,
  Search,
  User,
  Users,
} from "lucide-react";
import {
  ReservationLookup,
  type ReservationRecord,
} from "@/components/reservation/ReservationLookup";
import { formatKoreanDate, formatPhone } from "@/lib/schedule";
import { SLOT_CAPACITY } from "@/lib/site-config";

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

interface DayAvailability {
  date: string;
  isPast: boolean;
  isClosed: boolean;
  closedReason: string | null;
  dayStatus: "PAST" | "CLOSED" | "FULL" | "LIMITED" | "AVAILABLE";
  totalRemaining: number;
  slots: SlotItem[];
}

interface MonthAvailabilityResponse {
  month: string;
  today: string;
  days: DayAvailability[];
}

function shiftMonth(monthStr: string, delta: number): string {
  const [y, m] = monthStr.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function ReservationClient({ initialMonth }: { initialMonth: string }) {
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "lookup" ? "LOOKUP" : "NEW";
  const paramDate = searchParams.get("date");
  const paramSlot = searchParams.get("slot");

  const [mode, setMode] = useState<"NEW" | "LOOKUP">(initialMode);
  const [currentMonth, setCurrentMonth] = useState(
    paramDate && /^\d{4}-\d{2}-\d{2}$/.test(paramDate)
      ? paramDate.slice(0, 7)
      : initialMonth
  );
  const [monthData, setMonthData] = useState<MonthAvailabilityResponse | null>(null);
  const [loadingMonth, setLoadingMonth] = useState(true);

  const [visitType, setVisitType] = useState<"INDIVIDUAL" | "GROUP">("INDIVIDUAL");
  const [selectedDate, setSelectedDate] = useState<string>(paramDate || "");
  const [selectedSlot, setSelectedSlot] = useState<string>(paramSlot || "");
  const [visitorCount, setVisitorCount] = useState<number>(2);
  const [leaderName, setLeaderName] = useState("");
  const [leaderPhone, setLeaderPhone] = useState("");
  const [leaderEmail, setLeaderEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [needDocent, setNeedDocent] = useState(false);
  const [needWorshipRoom, setNeedWorshipRoom] = useState(false);
  const [needCafeteria, setNeedCafeteria] = useState(false);
  const [hasLargeBus, setHasLargeBus] = useState(false);
  const [busCount, setBusCount] = useState(1);
  const [prayerRequest, setPrayerRequest] = useState("");
  const [agreedPrivacy, setAgreedPrivacy] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedReservation, setConfirmedReservation] =
    useState<ReservationRecord | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const fetchMonth = useCallback(async (month: string) => {
    setLoadingMonth(true);
    try {
      const res = await fetch(`/api/availability?month=${month}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json: MonthAvailabilityResponse = await res.json();
        setMonthData(json);
        setSelectedDate((prev) => {
          if (prev && json.days.some((d) => d.date === prev && !d.isPast && !d.isClosed)) {
            return prev;
          }
          const firstOpen = json.days.find(
            (d) => !d.isPast && !d.isClosed && d.totalRemaining > 0
          );
          return firstOpen?.date || "";
        });
      }
    } finally {
      setLoadingMonth(false);
    }
  }, []);

  useEffect(() => {
    fetchMonth(currentMonth);
  }, [currentMonth, fetchMonth]);

  const selectedDayObj = useMemo(() => {
    if (!monthData || !selectedDate) return null;
    return monthData.days.find((d) => d.date === selectedDate) || null;
  }, [monthData, selectedDate]);

  useEffect(() => {
    if (!selectedDayObj) return;
    const match = selectedDayObj.slots.find(
      (s) => s.timeSlot === selectedSlot && s.remainingCount > 0
    );
    if (!match) {
      const firstAvail = selectedDayObj.slots.find((s) => s.remainingCount > 0);
      setSelectedSlot(firstAvail?.timeSlot || "");
    }
  }, [selectedDayObj, selectedSlot]);

  const activeSlotObj = useMemo(() => {
    return selectedDayObj?.slots.find((s) => s.timeSlot === selectedSlot) || null;
  }, [selectedDayObj, selectedSlot]);

  const calendarCells = useMemo(() => {
    if (!monthData) return [];
    const [y, m] = monthData.month.split("-").map(Number);
    const firstWeekday = new Date(y, m - 1, 1).getDay();
    const blanks = Array.from({ length: firstWeekday }, () => null);
    return [...blanks, ...monthData.days];
  }, [monthData]);

  function handleSelectVisitType(type: "INDIVIDUAL" | "GROUP") {
    setVisitType(type);
    if (type === "GROUP") {
      setNeedDocent(true);
      if (visitorCount < 10) setVisitorCount(20);
    } else {
      setNeedWorshipRoom(false);
      setNeedCafeteria(false);
      setHasLargeBus(false);
      if (visitorCount > 9) setVisitorCount(2);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    if (!selectedDate || !selectedSlot) {
      setSubmitError("방문하실 날짜와 시간대를 선택해 주세요.");
      return;
    }

    if (activeSlotObj && visitorCount > activeSlotObj.remainingCount) {
      setSubmitError(
        `선택하신 시간대의 잔여 인원은 ${activeSlotObj.remainingCount}명입니다. 인원 또는 시간대를 조정해 주세요.`
      );
      return;
    }

    if (!agreedPrivacy) {
      setSubmitError("예약 진행을 위해 개인정보 수집 및 이용에 동의해 주세요.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitType,
          visitDate: selectedDate,
          timeSlot: selectedSlot,
          visitorCount,
          leaderName,
          leaderPhone,
          leaderEmail,
          organization,
          needDocent,
          needWorshipRoom,
          needCafeteria,
          hasLargeBus,
          busCount: hasLargeBus ? busCount : 0,
          prayerRequest,
          agreedPrivacy: true,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setSubmitError(json.error || "예약 접수에 실패했습니다.");
      } else {
        setConfirmedReservation(json.reservation);
        fetchMonth(currentMonth);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch {
      setSubmitError("예약 전송 중 네트워크 오류가 발생했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // ignore clipboard denial
    }
  }

  const [displayYear, displayMonthNum] = currentMonth.split("-");

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
        <button
          type="button"
          onClick={() => {
            setMode("NEW");
            setConfirmedReservation(null);
          }}
          className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold transition-all ${
            mode === "NEW"
              ? "bg-olive text-white shadow-sm"
              : "bg-white border border-stone-border text-ink-secondary hover:bg-surface"
          }`}
        >
          <CalendarDays className="w-4 h-4" />
          새 방문 예약하기
        </button>
        <button
          type="button"
          onClick={() => setMode("LOOKUP")}
          className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold transition-all ${
            mode === "LOOKUP"
              ? "bg-olive text-white shadow-sm"
              : "bg-white border border-stone-border text-ink-secondary hover:bg-surface"
          }`}
        >
          <Search className="w-4 h-4" />
          예약 조회 · 변경 · 취소
        </button>
      </div>

      {mode === "LOOKUP" ? (
        <ReservationLookup initialCode={confirmedReservation?.reservationCode || ""} />
      ) : confirmedReservation ? (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-stone-border p-8 sm:p-10 shadow-sm space-y-6 text-center">
          <div className="w-16 h-16 rounded-full bg-olive-soft text-olive flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-widest uppercase text-bronze">
              RESERVATION CONFIRMED
            </p>
            <h2 className="font-serif-kr text-2xl sm:text-3xl font-semibold text-ink">
              순교지 방문 예약이 접수되었습니다
            </h2>
            <p className="text-sm text-ink-muted">
              예약 조회 및 변경 시 아래 예약 번호 또는 대표자 성함·연락처로 확인하실 수 있습니다.
            </p>
          </div>

          <div className="rounded-2xl bg-surface border border-stone-border p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-left">
              <p className="text-xs text-ink-muted">발급된 예약 번호</p>
              <p className="font-mono text-xl sm:text-2xl font-bold text-olive tracking-wide">
                {confirmedReservation.reservationCode}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyCode(confirmedReservation.reservationCode)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-stone-border text-sm font-medium text-ink hover:bg-canvas"
            >
              {copiedCode ? (
                <>
                  <Check className="w-4 h-4 text-olive" />
                  복사 완료
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-bronze" />
                  예약 번호 복사
                </>
              )}
            </button>
          </div>

          <div className="text-left rounded-2xl bg-canvas border border-stone-border p-5 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-muted">방문 유형</span>
              <strong className="text-ink">
                {confirmedReservation.visitType === "GROUP"
                  ? "단체 / 교회 순례 방문"
                  : "개인 / 소규모 가족 방문"}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">방문 일시</span>
              <strong className="text-ink">
                {formatKoreanDate(confirmedReservation.visitDate)} ·{" "}
                {confirmedReservation.timeSlot}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">방문 인원</span>
              <strong className="text-ink">{confirmedReservation.visitorCount}명</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">대표자</span>
              <strong className="text-ink">
                {confirmedReservation.leaderName} ({confirmedReservation.leaderPhone})
              </strong>
            </div>
            {confirmedReservation.organization && (
              <div className="flex justify-between">
                <span className="text-ink-muted">교회 / 소속</span>
                <strong className="text-ink">{confirmedReservation.organization}</strong>
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/guide#directions"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-olive text-white text-sm font-semibold hover:bg-olive-dark"
            >
              <MapPin className="w-4 h-4" />
              오시는 길 · 주차 안내 확인
            </Link>
            <button
              type="button"
              onClick={() => setMode("LOOKUP")}
              className="px-5 py-3 rounded-xl border border-stone-border bg-white text-sm font-medium text-ink hover:bg-surface"
            >
              예약 조회 화면으로 이동
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left main flow */}
          <div className="lg:col-span-8 space-y-8">
            {/* STEP 1: Visit Type */}
            <section className="bg-white rounded-2xl border border-stone-border p-6 sm:p-7 shadow-xs">
              <div className="flex items-center gap-2.5 mb-5">
                <span className="w-7 h-7 rounded-full bg-olive text-white text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <h2 className="font-serif-kr text-xl font-semibold text-ink">
                  방문 유형을 선택해 주세요
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => handleSelectVisitType("INDIVIDUAL")}
                  className={`text-left rounded-2xl border-2 p-5 transition-all ${
                    visitType === "INDIVIDUAL"
                      ? "border-olive bg-olive-soft/45"
                      : "border-stone-border bg-canvas/40 hover:border-bronze"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="w-10 h-10 rounded-xl bg-white border border-stone-border flex items-center justify-center text-olive">
                      <User className="w-5 h-5" />
                    </span>
                    {visitType === "INDIVIDUAL" && (
                      <span className="text-xs font-semibold text-olive">선택됨</span>
                    )}
                  </div>
                  <h3 className="font-serif-kr font-semibold text-lg text-ink">
                    개인 / 소규모 가족 방문
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-ink-muted leading-relaxed">
                    1~9인 자유 관람 및 소규모 해설 안내 신청. 조용한 개인 묵상과 가족 순례에 적합합니다.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectVisitType("GROUP")}
                  className={`text-left rounded-2xl border-2 p-5 transition-all ${
                    visitType === "GROUP"
                      ? "border-olive bg-olive-soft/45"
                      : "border-stone-border bg-canvas/40 hover:border-bronze"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="w-10 h-10 rounded-xl bg-white border border-stone-border flex items-center justify-center text-burgundy">
                      <Users className="w-5 h-5" />
                    </span>
                    {visitType === "GROUP" && (
                      <span className="text-xs font-semibold text-olive">선택됨</span>
                    )}
                  </div>
                  <h3 className="font-serif-kr font-semibold text-lg text-ink">
                    단체 / 교회 순례 방문
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-ink-muted leading-relaxed">
                    해설사 동행, 본당 예배실 사용, 식당 이용 문의 및 대형버스 주차 안내를 함께 신청합니다.
                  </p>
                </button>
              </div>
            </section>

            {/* STEP 2: Real-time Calendar & Time Slots */}
            <section className="bg-white rounded-2xl border border-stone-border p-6 sm:p-7 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-olive text-white text-xs font-bold flex items-center justify-center">
                    2
                  </span>
                  <h2 className="font-serif-kr text-xl font-semibold text-ink">
                    실시간 예약 캘린더 · 시간대 선택
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentMonth((m) => shiftMonth(m, -1))}
                    className="w-9 h-9 rounded-lg border border-stone-border flex items-center justify-center hover:bg-surface"
                    aria-label="이전 달"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-serif-kr font-semibold text-base min-w-[110px] text-center">
                    {displayYear}년 {Number(displayMonthNum)}월
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentMonth((m) => shiftMonth(m, 1))}
                    className="w-9 h-9 rounded-lg border border-stone-border flex items-center justify-center hover:bg-surface"
                    aria-label="다음 달"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted mb-4 pb-3 border-b border-stone-border/70">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-olive" /> 예약 가능
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-burgundy" /> 마감 임박
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-stone-border" /> 휴관 · 마감 (매주 월·주일 휴관)
                </span>
              </div>

              {/* Weekday Headers */}
              <div className="grid grid-cols-7 text-center text-xs font-semibold text-ink-muted mb-2">
                {["일", "월", "화", "수", "목", "금", "토"].map((day, idx) => (
                  <div
                    key={day}
                    className={`py-1.5 ${idx === 0 ? "text-burgundy" : ""}`}
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              {loadingMonth ? (
                <div className="h-64 rounded-xl bg-surface/60 animate-pulse flex items-center justify-center text-sm text-ink-muted">
                  실시간 예약 현황을 불러오는 중...
                </div>
              ) : (
                <div className="grid grid-cols-7 gap-1.5">
                  {calendarCells.map((day, idx) => {
                    if (!day) {
                      return <div key={`blank-${idx}`} className="h-14 sm:h-16" />;
                    }
                    const dayNum = Number(day.date.slice(8, 10));
                    const isSelected = day.date === selectedDate;
                    const disabled = day.isPast || day.isClosed || day.dayStatus === "FULL";

                    return (
                      <button
                        key={day.date}
                        type="button"
                        disabled={disabled}
                        onClick={() => setSelectedDate(day.date)}
                        title={day.closedReason || `${day.date} 잔여 ${day.totalRemaining}명`}
                        className={`h-14 sm:h-16 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-sm transition-all ${
                          isSelected
                            ? "border-olive bg-olive text-white font-semibold shadow-xs"
                            : disabled
                              ? "border-transparent bg-surface/60 text-ink-muted/50 cursor-not-allowed"
                              : "border-stone-border/70 bg-canvas/50 hover:border-olive hover:bg-white text-ink"
                        }`}
                      >
                        <span>{dayNum}</span>
                        {!day.isPast && (
                          <span
                            className={`text-[10px] leading-none ${
                              isSelected
                                ? "text-white/90"
                                : day.isClosed
                                  ? "text-ink-muted/60"
                                  : day.dayStatus === "FULL"
                                    ? "text-burgundy/70"
                                    : day.dayStatus === "LIMITED"
                                      ? "text-burgundy font-semibold"
                                      : "text-olive"
                            }`}
                          >
                            {day.isClosed
                              ? "휴관"
                              : day.dayStatus === "FULL"
                                ? "마감"
                                : `${day.totalRemaining}명`}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Time Slots for Selected Date */}
              {selectedDayObj && (
                <div className="mt-6 pt-6 border-t border-stone-border">
                  <p className="text-sm font-semibold text-ink mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-bronze" />
                    {formatKoreanDate(selectedDayObj.date)} 예약 가능 시간대
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {selectedDayObj.slots.map((slot) => {
                      const isSelected = slot.timeSlot === selectedSlot;
                      const isDisabled = slot.remainingCount <= 0;
                      return (
                        <button
                          key={slot.timeSlot}
                          type="button"
                          disabled={isDisabled}
                          onClick={() => setSelectedSlot(slot.timeSlot)}
                          className={`rounded-xl border p-3.5 text-left transition-all ${
                            isSelected
                              ? "border-olive bg-olive-soft ring-1 ring-olive"
                              : isDisabled
                                ? "border-stone-border bg-surface/60 opacity-55 cursor-not-allowed"
                                : "border-stone-border bg-canvas/50 hover:border-olive hover:bg-white"
                          }`}
                        >
                          <p className="text-xs text-ink-muted">{slot.period}</p>
                          <p className="font-semibold text-base text-ink mt-0.5">
                            {slot.label}
                          </p>
                          <p
                            className={`text-xs mt-1 font-medium ${
                              isDisabled
                                ? "text-ink-muted"
                                : slot.status === "LIMITED"
                                  ? "text-burgundy"
                                  : "text-olive"
                            }`}
                          >
                            {isDisabled
                              ? "예약 마감"
                              : `잔여 ${slot.remainingCount} / ${slot.capacity}명`}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            {/* STEP 3: Application Form */}
            <section className="bg-white rounded-2xl border border-stone-border p-6 sm:p-7 shadow-xs space-y-5">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-olive text-white text-xs font-bold flex items-center justify-center">
                  3
                </span>
                <h2 className="font-serif-kr text-xl font-semibold text-ink">
                  방문 신청서 작성
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-ink mb-1.5">
                    방문 인원 (명) <span className="text-burgundy">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={activeSlotObj ? Math.max(1, activeSlotObj.remainingCount) : SLOT_CAPACITY}
                    required
                    value={visitorCount}
                    onChange={(e) =>
                      setVisitorCount(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="w-full rounded-xl border border-stone-border bg-canvas/40 px-4 py-3 text-base focus:outline-none focus:border-olive focus:bg-white"
                  />
                  {activeSlotObj && (
                    <p className="mt-1 text-xs text-ink-muted">
                      선택 시간대 최대 예약 가능: {activeSlotObj.remainingCount}명
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink mb-1.5">
                    {visitType === "GROUP" ? "교회 / 단체명" : "소속 교회 또는 가족명 (선택)"}
                    {visitType === "GROUP" && <span className="text-burgundy"> *</span>}
                  </label>
                  <input
                    type="text"
                    required={visitType === "GROUP"}
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder={
                      visitType === "GROUP"
                        ? "예: 대전 중앙성결교회 청년부"
                        : "예: 천안 가족 방문"
                    }
                    className="w-full rounded-xl border border-stone-border bg-canvas/40 px-4 py-3 text-base focus:outline-none focus:border-olive focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink mb-1.5">
                    대표자 성함 <span className="text-burgundy">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={leaderName}
                    onChange={(e) => setLeaderName(e.target.value)}
                    placeholder="홍길동"
                    className="w-full rounded-xl border border-stone-border bg-canvas/40 px-4 py-3 text-base focus:outline-none focus:border-olive focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink mb-1.5">
                    대표자 휴대폰 번호 <span className="text-burgundy">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={leaderPhone}
                    onChange={(e) => setLeaderPhone(formatPhone(e.target.value))}
                    placeholder="010-0000-0000"
                    className="w-full rounded-xl border border-stone-border bg-canvas/40 px-4 py-3 text-base focus:outline-none focus:border-olive focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-ink mb-1.5">
                    이메일 (선택)
                  </label>
                  <input
                    type="email"
                    value={leaderEmail}
                    onChange={(e) => setLeaderEmail(e.target.value)}
                    placeholder="example@church.or.kr"
                    className="w-full rounded-xl border border-stone-border bg-canvas/40 px-4 py-3 text-base focus:outline-none focus:border-olive focus:bg-white"
                  />
                </div>
              </div>

              {/* Options */}
              <div className="rounded-2xl bg-surface/70 border border-stone-border p-5 space-y-3">
                <p className="text-sm font-semibold text-ink">안내 및 시설 이용 신청</p>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={needDocent}
                    onChange={(e) => setNeedDocent(e.target.checked)}
                    className="mt-1 w-4 h-4 accent-olive"
                  />
                  <span className="text-sm text-ink-secondary">
                    <strong className="text-ink">순교 해설사 동행 안내 신청</strong> (무료 · 66인 순교 역사와 기념관 전시 해설)
                  </span>
                </label>

                {visitType === "GROUP" && (
                  <>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={needWorshipRoom}
                        onChange={(e) => setNeedWorshipRoom(e.target.checked)}
                        className="mt-1 w-4 h-4 accent-olive"
                      />
                      <span className="text-sm text-ink-secondary">
                        <strong className="text-ink">본당 예배실 이용 신청</strong> (순례 중 경건회 · 결단 예배 진행)
                      </span>
                    </label>

                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={needCafeteria}
                        onChange={(e) => setNeedCafeteria(e.target.checked)}
                        className="mt-1 w-4 h-4 accent-olive"
                      />
                      <span className="text-sm text-ink-secondary">
                        <strong className="text-ink">교회 식당 이용 문의</strong> (담당자 확인 후 별도 연락 안내)
                      </span>
                    </label>

                    <div className="pt-1 flex flex-wrap items-center gap-4">
                      <label className="inline-flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={hasLargeBus}
                          onChange={(e) => setHasLargeBus(e.target.checked)}
                          className="w-4 h-4 accent-olive"
                        />
                        <span className="text-sm text-ink-secondary inline-flex items-center gap-1.5">
                          <Bus className="w-4 h-4 text-bronze" />
                          <strong className="text-ink">대형버스 주차 필요</strong>
                        </span>
                      </label>
                      {hasLargeBus && (
                        <div className="inline-flex items-center gap-2 text-sm">
                          <input
                            type="number"
                            min={1}
                            max={5}
                            value={busCount}
                            onChange={(e) =>
                              setBusCount(Math.max(1, Math.min(5, Number(e.target.value) || 1)))
                            }
                            className="w-16 rounded-lg border border-stone-border bg-white px-2.5 py-1 text-center"
                          />
                          <span className="text-ink-muted">대</span>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">
                  요청 사항 및 함께 나눌 기도 제목 (선택)
                </label>
                <textarea
                  rows={4}
                  value={prayerRequest}
                  onChange={(e) => setPrayerRequest(e.target.value)}
                  placeholder="휠체어 이동 지원, 어르신 동반, 예배 인도 요청 또는 순례를 통해 품은 기도 제목을 자유롭게 적어주세요."
                  className="w-full rounded-xl border border-stone-border bg-canvas/40 px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-olive focus:bg-white"
                />
              </div>

              <div className="rounded-xl bg-canvas border border-stone-border p-4">
                <label className="flex items-start gap-3 cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={agreedPrivacy}
                    onChange={(e) => setAgreedPrivacy(e.target.checked)}
                    className="mt-1 w-4 h-4 accent-olive"
                  />
                  <span className="text-ink-secondary">
                    <strong className="text-ink">[필수]</strong> 순교지 방문 예약 접수·안내 연락 및 예약 조회를 위한 개인정보(성명, 연락처, 소속, 기도제목) 수집·이용에 동의합니다.{" "}
                    <Link
                      href="/privacy"
                      target="_blank"
                      className="text-olive underline underline-offset-4 font-medium"
                    >
                      개인정보처리방침 보기
                    </Link>
                  </span>
                </label>
              </div>

              {submitError && (
                <div className="flex items-start gap-2.5 rounded-xl bg-burgundy-soft border border-burgundy/25 p-4 text-sm text-burgundy">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}
            </section>
          </div>

          {/* Right Sticky Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-white rounded-2xl border border-stone-border p-6 shadow-sm space-y-5">
              <div className="pb-4 border-b border-stone-border">
                <p className="text-xs font-semibold tracking-wider uppercase text-bronze">
                  BOOKING SUMMARY
                </p>
                <h3 className="font-serif-kr text-xl font-semibold text-ink mt-1">
                  선택한 예약 요약
                </h3>
              </div>

              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">방문 유형</dt>
                  <dd className="font-semibold text-ink text-right">
                    {visitType === "GROUP" ? "단체 / 교회 순례" : "개인 / 소규모 가족"}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">방문 날짜</dt>
                  <dd className="font-semibold text-ink text-right">
                    {selectedDate ? formatKoreanDate(selectedDate) : "날짜 미선택"}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">방문 시간</dt>
                  <dd className="font-semibold text-ink text-right">
                    {activeSlotObj ? activeSlotObj.label : "시간 미선택"}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">방문 인원</dt>
                  <dd className="font-semibold text-olive text-right">{visitorCount}명</dd>
                </div>
                <div className="pt-2 border-t border-stone-border/70">
                  <dt className="text-ink-muted mb-2">신청 항목</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {needDocent && (
                      <span className="px-2.5 py-1 rounded-md bg-olive-soft text-olive text-xs font-medium">
                        해설사 동행
                      </span>
                    )}
                    {visitType === "GROUP" && needWorshipRoom && (
                      <span className="px-2.5 py-1 rounded-md bg-surface text-ink-secondary text-xs font-medium">
                        예배실 이용
                      </span>
                    )}
                    {visitType === "GROUP" && needCafeteria && (
                      <span className="px-2.5 py-1 rounded-md bg-surface text-ink-secondary text-xs font-medium">
                        식당 문의
                      </span>
                    )}
                    {visitType === "GROUP" && hasLargeBus && (
                      <span className="px-2.5 py-1 rounded-md bg-surface text-ink-secondary text-xs font-medium">
                        대형버스 {busCount}대
                      </span>
                    )}
                    {!needDocent &&
                      !(visitType === "GROUP" && (needWorshipRoom || needCafeteria || hasLargeBus)) && (
                        <span className="text-xs text-ink-muted">자유 관람</span>
                      )}
                  </dd>
                </div>
              </dl>

              <button
                type="submit"
                disabled={submitting || !selectedDate || !selectedSlot}
                className="w-full py-4 rounded-xl bg-olive hover:bg-olive-dark text-white font-semibold text-base transition-colors shadow-xs disabled:opacity-50"
              >
                {submitting ? "예약 접수 중..." : "순교지 방문 예약 확정하기"}
              </button>

              <p className="text-xs text-ink-muted leading-relaxed">
                입장료 및 해설사 안내는 무료입니다. 당일 일정 변경이나 긴급 문의는 순례 담당 직통 번호로 연락해 주세요.
              </p>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}
