"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  Bus,
  Car,
  Check,
  ChevronDown,
  Clock,
  Coffee,
  Copy,
  ExternalLink,
  HelpCircle,
  MapPin,
  ParkingCircle,
  TrainFront,
  Utensils,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

const FACILITY_ICONS: Record<string, React.ReactNode> = {
  parking: <ParkingCircle className="w-5 h-5 text-olive" />,
  lounge: <Coffee className="w-5 h-5 text-bronze" />,
  restroom: <MapPin className="w-5 h-5 text-olive" />,
  cafeteria: <Utensils className="w-5 h-5 text-burgundy" />,
};

export function GuideInteractive() {
  const [courseKey, setCourseKey] = useState<"short" | "deep">("deep");
  const [transportTab, setTransportTab] = useState<"car" | "transit" | "bus">("car");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedAddr, setCopiedAddr] = useState(false);

  const activeCourse = SITE_CONFIG.pilgrimageCourses[courseKey];

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.address.road);
      setCopiedAddr(true);
      setTimeout(() => setCopiedAddr(false), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-20">
      {/* 1. RECOMMENDED PILGRIMAGE COURSES */}
      <section id="courses" className="scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-bronze">
              RECOMMENDED COURSES
            </p>
            <h2 className="font-serif-kr text-2xl sm:text-3xl font-semibold text-ink">
              추천 순례 코스
            </h2>
            <p className="text-ink-muted">
              순례 일정과 동행 인원에 맞춰 가장 은혜로운 코스를 선택해 보세요.
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-surface p-1 border border-stone-border self-start">
            <button
              type="button"
              onClick={() => setCourseKey("short")}
              className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                courseKey === "short"
                  ? "bg-white text-olive shadow-xs"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              30분 요약 코스
            </button>
            <button
              type="button"
              onClick={() => setCourseKey("deep")}
              className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                courseKey === "deep"
                  ? "bg-white text-olive shadow-xs"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              1시간 묵상 코스
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-stone-border p-6 sm:p-8 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-stone-border">
            <div className="space-y-1">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-olive-soft text-olive text-xs font-semibold">
                {activeCourse.badge}
              </span>
              <h3 className="font-serif-kr text-2xl font-semibold text-ink">
                {activeCourse.title}
              </h3>
              <p className="text-sm text-ink-secondary">{activeCourse.description}</p>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface text-sm font-semibold text-ink">
              <Clock className="w-4 h-4 text-bronze" />
              총 소요 {activeCourse.totalTime}
            </div>
          </div>

          <div className="pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {activeCourse.steps.map((step) => (
              <div
                key={step.order}
                className="rounded-2xl bg-canvas border border-stone-border p-5 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-serif-kr text-lg font-bold text-bronze">
                      STEP {step.order}
                    </span>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-white border border-stone-border text-ink-muted">
                      {step.time}
                    </span>
                  </div>
                  <h4 className="font-serif-kr font-semibold text-base text-ink leading-snug">
                    {step.title}
                  </h4>
                  <p className="text-sm text-ink-secondary leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. FACILITIES */}
      <section id="facilities" className="scroll-mt-24">
        <div className="space-y-2 mb-8">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-bronze">
            FACILITIES
          </p>
          <h2 className="font-serif-kr text-2xl sm:text-3xl font-semibold text-ink">
            편의 시설 안내
          </h2>
          <p className="text-ink-muted">
            어르신과 어린이, 교회 단체 순례객 모두 편안하게 머무실 수 있도록 준비되어 있습니다.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {SITE_CONFIG.facilities.map((fac) => (
            <div
              key={fac.id}
              className="bg-white rounded-2xl border border-stone-border p-6 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-xl bg-surface flex items-center justify-center">
                  {FACILITY_ICONS[fac.id]}
                </div>
                <span className="px-3 py-1 rounded-full bg-canvas border border-stone-border text-xs font-medium text-ink-secondary">
                  {fac.status}
                </span>
              </div>
              <h3 className="font-serif-kr text-lg font-semibold text-ink">{fac.title}</h3>
              <p className="text-sm text-ink-secondary leading-relaxed">{fac.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. DIRECTIONS & LARGE BUS GUIDE */}
      <section id="directions" className="scroll-mt-24">
        <div className="space-y-2 mb-8">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-bronze">
            DIRECTIONS &amp; PARKING
          </p>
          <h2 className="font-serif-kr text-2xl sm:text-3xl font-semibold text-ink">
            오시는 길 및 주차 안내
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Map & Address Card */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-stone-border overflow-hidden shadow-xs flex flex-col">
            <div className="relative h-56 bg-[#E9E2D4] overflow-hidden">
              <iframe
                title="병촌성결교회 위치 지도"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=127.015%2C36.160%2C127.060%2C36.188&layer=mapnik&marker=${SITE_CONFIG.address.lat}%2C${SITE_CONFIG.address.lng}`}
                className="w-full h-full border-0"
                loading="lazy"
              />
            </div>
            <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-olive">
                  <MapPin className="w-3.5 h-3.5" />
                  병촌성결교회 · 66인 순교 및 안보기념관
                </span>
                <p className="font-serif-kr text-lg font-semibold text-ink">
                  {SITE_CONFIG.address.road}
                </p>
                <p className="text-xs text-ink-muted">
                  지번: {SITE_CONFIG.address.jibun} (우 {SITE_CONFIG.address.postalCode})
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={copyAddress}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-stone-border bg-canvas hover:bg-surface text-sm font-medium text-ink transition-colors"
                >
                  {copiedAddr ? (
                    <>
                      <Check className="w-4 h-4 text-olive" />
                      주소가 복사되었습니다
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-bronze" />
                      도로명 주소 복사하기
                    </>
                  )}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={SITE_CONFIG.links.naverMap}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#03C75A]/12 text-[#027A37] hover:bg-[#03C75A]/20 text-xs font-semibold transition-colors"
                  >
                    네이버 지도
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={SITE_CONFIG.links.kakaoMap}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#FEE500]/35 text-[#3C1E1E] hover:bg-[#FEE500]/55 text-xs font-semibold transition-colors"
                  >
                    카카오맵 길찾기
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Transport Tabs */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-border p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTransportTab("car")}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  transportTab === "car"
                    ? "bg-olive text-white"
                    : "bg-surface text-ink-secondary hover:bg-stone-border/60"
                }`}
              >
                <Car className="w-4 h-4" />
                자가용 안내
              </button>
              <button
                type="button"
                onClick={() => setTransportTab("transit")}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  transportTab === "transit"
                    ? "bg-olive text-white"
                    : "bg-surface text-ink-secondary hover:bg-stone-border/60"
                }`}
              >
                <TrainFront className="w-4 h-4" />
                대중교통 안내
              </button>
              <button
                type="button"
                onClick={() => setTransportTab("bus")}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  transportTab === "bus"
                    ? "bg-burgundy text-white"
                    : "bg-burgundy-soft/70 text-burgundy hover:bg-burgundy-soft"
                }`}
              >
                <Bus className="w-4 h-4" />
                대형버스 진입로 안내
              </button>
            </div>

            {transportTab === "car" && (
              <div className="space-y-4 text-sm text-ink-secondary leading-relaxed">
                <div className="rounded-2xl bg-canvas border border-stone-border p-5">
                  <p className="font-semibold text-ink mb-1">내비게이션 검색어</p>
                  <p className="text-base font-serif-kr font-semibold text-olive">
                    {SITE_CONFIG.address.navKeyword}
                  </p>
                </div>
                <div className="rounded-2xl overflow-hidden border border-stone-border bg-canvas">
                  <img
                    src="/images/hero-sanctuary.jpg"
                    alt="병촌성결교회 본당 진입로 및 앞마당 주차장"
                    className="w-full h-48 sm:h-52 object-cover"
                  />
                  <p className="px-4 py-2.5 text-xs text-ink-muted bg-surface/70 border-t border-stone-border">
                    병촌성결교회 정문 앞 진입로 및 무료 주차장 전경
                  </p>
                </div>
                <ul className="space-y-2.5 list-disc pl-5">
                  <li>
                    <strong className="text-ink">호남고속도로 논산IC 출발:</strong> 논산 시내·성동면 방면으로 약 20분 소요됩니다.
                  </li>
                  <li>
                    <strong className="text-ink">서천공주고속도로 서부여IC 출발:</strong> 성동면·강경 방면 지방도를 따라 약 15분 소요됩니다.
                  </li>
                  <li>
                    <strong className="text-ink">주차 안내:</strong> 교회 정문 앞과 기념관 옆 전용 주차장을 무료로 이용하실 수 있습니다.
                  </li>
                </ul>
              </div>
            )}

            {transportTab === "transit" && (
              <div className="space-y-4 text-sm text-ink-secondary leading-relaxed">
                <ul className="space-y-3 list-disc pl-5">
                  <li>
                    <strong className="text-ink">KTX / 기차 이용 (논산역 · 강경역):</strong>{" "}
                    논산역 또는 강경역 하차 후 택시 이용 시 약 15~20분 소요됩니다. (강경역이 병촌성결교회와 더 가깝습니다.)
                  </li>
                  <li>
                    <strong className="text-ink">시외버스 이용 (논산시외버스터미널):</strong>{" "}
                    터미널에서 성동면(병촌·개척리) 방면 시내버스 탑승 후 &lsquo;병촌&rsquo; 정류장 하차, 도보 약 5분 거리입니다.
                  </li>
                  <li>
                    <strong className="text-ink">배차 간격 유의:</strong> 농촌 지역 특성상 시내버스 배차 간격이 넓으므로 강경역/논산역에서 택시 이동을 권장합니다.
                  </li>
                </ul>
              </div>
            )}

            {transportTab === "bus" && (
              <div className="space-y-4 text-sm text-ink-secondary leading-relaxed">
                <div className="rounded-2xl bg-burgundy-soft/70 border border-burgundy/25 p-5 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-burgundy shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-semibold text-burgundy">
                      45인승 대형 순례버스 진입 시 필수 확인
                    </p>
                    <p className="text-ink-secondary">
                      마을 안쪽 좁은 농로로 안내되는 경우가 있어, 반드시 <strong>성동면 금백로 큰길(성동면 행정복지센터 방면)</strong>을 경유하여 병촌길 주 진입로로 들어오시기 바랍니다.
                    </p>
                  </div>
                </div>
                <div className="rounded-2xl overflow-hidden border border-stone-border bg-canvas">
                  <img
                    src="/images/bus-parking.jpg"
                    alt="병촌성결교회 앞마당 45인승 대형 순례버스 주차 모습"
                    className="w-full h-52 sm:h-60 object-cover"
                  />
                  <p className="px-4 py-2.5 text-xs text-ink-muted bg-surface/70 border-t border-stone-border">
                    교회 앞마당 및 순교기념탑 인근 대형 순례버스 주차 및 승·하차 구역 실제 모습
                  </p>
                </div>
                <ul className="space-y-2.5 list-disc pl-5">
                  <li>
                    <strong className="text-ink">버스 주차 구역:</strong> 교회 앞 대형버스 전용 주차 공간(최대 2~3대)에 정차 후 하차해 주세요.
                  </li>
                  <li>
                    <strong className="text-ink">사전 주차 안내 지원:</strong> 2대 이상 대형버스로 방문하실 경우 예약 신청 시 [대형버스 주차 필요]에 체크해 주시면 도착 10분 전 진입 안내를 도와드립니다.
                  </li>
                </ul>
              </div>
            )}

            <div className="pt-4 border-t border-stone-border flex flex-wrap items-center justify-between gap-3 text-sm">
              <p className="text-ink-muted">
                도착 직전 길 안내가 필요하시면{" "}
                <a
                  href={`tel:${SITE_CONFIG.contact.pilgrimageDirectPhone}`}
                  className="font-semibold text-olive underline underline-offset-4"
                >
                  {SITE_CONFIG.contact.pilgrimageDirectPhone}
                </a>
                으로 연락해 주세요.
              </p>
              <Link
                href="/reservation"
                className="text-olive font-semibold hover:underline"
              >
                단체 방문 예약하기 →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FAQ ACCORDION */}
      <section id="faq" className="scroll-mt-24">
        <div className="space-y-2 mb-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.2em] uppercase text-bronze">
            <HelpCircle className="w-4 h-4" />
            FREQUENTLY ASKED QUESTIONS
          </span>
          <h2 className="font-serif-kr text-2xl sm:text-3xl font-semibold text-ink">
            자주 묻는 질문
          </h2>
        </div>

        <div className="bg-white rounded-3xl border border-stone-border divide-y divide-stone-border overflow-hidden shadow-xs">
          {SITE_CONFIG.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-canvas/70 transition-colors"
                  aria-expanded={isOpen}
                >
                  <span className="font-serif-kr font-semibold text-base sm:text-lg text-ink">
                    <span className="text-bronze mr-2.5">Q.</span>
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-ink-muted shrink-0 transition-transform ${
                      isOpen ? "rotate-180 text-olive" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 pt-1 text-sm sm:text-[15px] text-ink-secondary leading-relaxed bg-canvas/40">
                    <div className="pl-7 border-l-2 border-bronze/50">{faq.a}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
