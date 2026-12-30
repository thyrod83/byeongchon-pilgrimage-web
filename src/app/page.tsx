import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  Heart,
  MapPin,
  Megaphone,
  Quote,
} from "lucide-react";
import { TodayStatusCard } from "@/components/home/TodayStatusCard";
import { prisma } from "@/lib/prisma";
import {
  addDays,
  buildDaySlots,
  formatDateShort,
  formatKoreanDate,
  getClosedDayLabel,
  getKstTodayString,
} from "@/lib/schedule";
import { SITE_CONFIG } from "@/lib/site-config";

export const dynamic = "force-dynamic";

async function getHomeData() {
  const today = getKstTodayString();
  const lookaheadDates = Array.from({ length: 7 }, (_, i) => addDays(today, i));

  const [reservations, blockedDates, featuredReviews, pinnedNotices] = await Promise.all([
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
    prisma.review.findMany({
      orderBy: [{ isFeatured: "desc" }, { amenCount: "desc" }, { createdAt: "desc" }],
      take: 4,
    }),
    prisma.notice.findMany({
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
      take: 2,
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

  return {
    availability: {
      today: todaySummary,
      nextOpen: nextOpenSummary,
    },
    reviews: featuredReviews.map((r) => {
      let images: string[] = [];
      try {
        const parsed = JSON.parse(r.imageUrls);
        if (Array.isArray(parsed)) images = parsed;
      } catch {
        images = [];
      }
      return {
        ...r,
        images,
        createdAtStr: formatDateShort(r.createdAt),
      };
    }),
    notices: pinnedNotices.map((n) => ({
      ...n,
      createdAtStr: formatDateShort(n.createdAt),
    })),
  };
}

export default async function HomePage() {
  const { availability, reviews, notices } = await getHomeData();

  return (
    <div className="pb-6">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#1E1C19] text-white">
        <div
          className="absolute inset-0 bg-cover bg-[center_32%] scale-[1.01]"
          style={{ backgroundImage: "url('/images/hero-sanctuary.jpg')" }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#1B1916]/72 via-[#1B1916]/58 to-[#1B1916]/86"
          aria-hidden="true"
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-28 sm:pt-28 sm:pb-36">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 backdrop-blur-sm border border-white/20 text-xs sm:text-sm text-[#EFE6D5]">
              <span className="w-1.5 h-1.5 rounded-full bg-bronze" />
              {SITE_CONFIG.designation} · {SITE_CONFIG.memorialName}
            </div>

            <h1 className="font-serif-kr text-3xl sm:text-5xl font-semibold leading-[1.32] tracking-tight text-white">
              순교의 피 위에 세워진
              <br />
              영성의 땅, <span className="text-[#E7D3AD]">병촌성결교회</span>
            </h1>

            <p className="text-base sm:text-lg text-[#E6DFD4] leading-relaxed max-w-2xl">
              {SITE_CONFIG.subTagline} 개인 묵상 순례부터 교회 단체 순례까지,
              기념관 안내와 예배의 자리를 정성껏 준비해 드립니다.
            </p>

            {/* Quick Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3.5">
              <Link
                href="/reservation"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl bg-olive hover:bg-olive-dark text-white font-semibold text-base shadow-lg transition-all"
              >
                <CalendarCheck2 className="w-5 h-5" />
                순교지 방문 예약하기
              </Link>
              <Link
                href="/guide#directions"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl bg-white/12 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white font-medium text-base transition-all"
              >
                <MapPin className="w-5 h-5 text-[#E7D3AD]" />
                오시는 길 / 주차 안내
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* TODAY VISITOR STATUS CARD */}
      <TodayStatusCard initialData={availability} />

      {/* NOTICE STRIP */}
      {notices.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <div className="bg-surface/80 border border-stone-border rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-burgundy text-white text-xs font-semibold shrink-0">
                <Megaphone className="w-3 h-3" />
                공지
              </span>
              <Link
                href="/community?tab=notices"
                className="text-sm font-medium text-ink hover:text-olive truncate"
              >
                {notices[0].title}
              </Link>
            </div>
            <Link
              href="/community?tab=notices"
              className="text-xs font-medium text-ink-muted hover:text-ink shrink-0"
            >
              공지사항 전체보기 →
            </Link>
          </div>
        </section>
      )}

      {/* STORY BRIDGE SECTION */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-bronze">
              02 · THE STORY OF BYEONGCHON
            </p>
            <h2 className="font-serif-kr text-2xl sm:text-3xl font-semibold text-ink leading-snug">
              한 마을 교회에서 피어난
              <br />
              66인의 거룩한 믿음의 고백
            </h2>
            <p className="text-ink-secondary leading-relaxed">
              1950년 9월 27일, 한국전쟁의 격랑 속에서 병촌성결교회의 어린아이부터
              어르신까지 66인의 성도는 신앙을 부인하지 않고 끝까지 찬송과 기도로
              순교의 길을 걸었습니다. 그 고귀한 믿음의 흔적은 오늘날 기독교대한성결교회
              순교사적 제1호로 남아 한국 교회의 영성을 일깨우고 있습니다.
            </p>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="rounded-xl bg-surface border border-stone-border p-4">
                <p className="font-serif-kr text-lg sm:text-xl font-bold text-burgundy">
                  1950.09.27
                </p>
                <p className="text-xs text-ink-muted mt-1">병촌 순교 기념일</p>
              </div>
              <div className="rounded-xl bg-surface border border-stone-border p-4">
                <p className="font-serif-kr text-lg sm:text-xl font-bold text-olive">
                  66인
                </p>
                <p className="text-xs text-ink-muted mt-1">신앙을 지킨 순교자</p>
              </div>
              <div className="rounded-xl bg-surface border border-stone-border p-4">
                <p className="font-serif-kr text-lg sm:text-xl font-bold text-ink">
                  제1호
                </p>
                <p className="text-xs text-ink-muted mt-1">기성 순교사적지</p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/story"
                className="inline-flex items-center gap-2 text-olive font-semibold hover:text-olive-dark transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                병촌의 순교 역사와 기념관 미리보기
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="overflow-hidden rounded-2xl border border-stone-border bg-white shadow-xs">
              <img
                src="/images/memorial-hall.jpg"
                alt="66인 순교 및 안보기념관 전경"
                className="w-full h-44 sm:h-48 object-cover"
              />
              <div className="p-3.5">
                <p className="font-serif-kr text-sm font-semibold text-ink">
                  66인 순교 및 안보기념관
                </p>
                <p className="text-xs text-ink-muted mt-0.5">역사 전시 · 영상 관람</p>
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-stone-border bg-white shadow-xs">
              <img
                src="/images/martyr-monument.jpg"
                alt="66인 순교기념탑"
                className="w-full h-44 sm:h-48 object-cover"
              />
              <div className="p-3.5">
                <p className="font-serif-kr text-sm font-semibold text-ink">
                  66인 순교기념탑
                </p>
                <p className="text-xs text-ink-muted mt-0.5">참배 · 필그림 쉼터</p>
              </div>
            </div>
            <div className="col-span-2 overflow-hidden rounded-2xl border border-stone-border bg-white shadow-xs">
              <img
                src="/images/memorial-interior.jpg"
                alt="66인 순교자 추모실 내부"
                className="w-full h-44 sm:h-52 object-cover"
              />
              <div className="p-3.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-serif-kr text-sm font-semibold text-ink">
                    66인 순교자 추모실
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    66인의 이름이 새겨진 원형 추모 공간에서 드리는 침묵 기도
                  </p>
                </div>
                <Link
                  href="/story#heritage"
                  className="text-xs font-semibold text-olive hover:underline shrink-0"
                >
                  유적 더 보기 →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 my-20">
        <div className="pilgrimage-divider" />
      </div>

      {/* BEST PILGRIMAGE REVIEWS PREVIEW */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-bronze">
              05 · GRACE &amp; TESTIMONIES
            </p>
            <h2 className="font-serif-kr text-2xl sm:text-3xl font-semibold text-ink">
              베스트 순례 후기 · 은혜 나눔
            </h2>
            <p className="text-sm sm:text-base text-ink-muted">
              병촌의 순교 현장을 걸으며 받은 은혜와 결단을 함께 나눕니다.
            </p>
          </div>
          <Link
            href="/community"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-border bg-white hover:bg-surface text-sm font-medium text-ink transition-colors self-start sm:self-auto"
          >
            은혜 나눔 더 보기 / 후기 쓰기
            <ArrowRight className="w-4 h-4 text-olive" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {reviews.map((review) => (
            <Link
              key={review.id}
              href={`/community?review=${review.id}`}
              className="group flex flex-col bg-white rounded-2xl border border-stone-border overflow-hidden hover:border-olive/50 hover:shadow-md transition-all"
            >
              <div className="relative h-40 bg-surface overflow-hidden">
                {review.images[0] ? (
                  <img
                    src={review.images[0]}
                    alt={review.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-bronze/60 p-4">
                    <Quote className="w-7 h-7 mb-1" />
                    <span className="font-serif-kr text-xs">순례 묵상 기록</span>
                  </div>
                )}
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/92 backdrop-blur-xs text-xs font-semibold text-olive shadow-xs">
                  #{review.tag}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <h3 className="font-serif-kr font-semibold text-base text-ink leading-snug line-clamp-2 group-hover:text-olive transition-colors">
                  {review.title}
                </h3>
                <p className="mt-2.5 text-sm text-ink-muted line-clamp-3 flex-1">
                  {review.content}
                </p>
                <div className="mt-4 pt-3.5 border-t border-stone-border/70 flex items-center justify-between text-xs text-ink-muted">
                  <div className="truncate pr-2">
                    <span className="font-medium text-ink-secondary">{review.authorName}</span>
                    {review.organization && (
                      <span className="ml-1 opacity-80">· {review.organization}</span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-burgundy font-medium shrink-0">
                    <Heart className="w-3.5 h-3.5 fill-burgundy/20" />
                    {review.amenCount}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* BOTTOM INVITATION BANNER */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="rounded-3xl bg-olive text-white p-8 sm:p-12 relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#D8C49B]">
                PILGRIMAGE RESERVATION
              </p>
              <h2 className="font-serif-kr text-2xl sm:text-3xl font-semibold leading-snug">
                개인 묵상 순례부터 교회 단체 순례까지
                <br className="hidden sm:block" /> 미리 예약하고 평안히 다녀가세요
              </h2>
              <p className="text-sm sm:text-base text-white/80">
                단체 순례팀은 해설사 동행, 본당 예배실 사용, 대형버스 주차 안내를 함께 신청하실 수 있습니다.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/reservation"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-olive font-semibold hover:bg-canvas transition-colors"
              >
                방문 예약 신청
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/reservation?mode=lookup"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/12 border border-white/25 text-white font-medium hover:bg-white/20 transition-colors"
              >
                예약 조회 · 변경
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
