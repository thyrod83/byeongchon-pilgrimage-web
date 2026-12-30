import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarCheck2, Clock, Flame, Landmark, Sparkles } from "lucide-react";
import { HeritageGallery } from "@/components/story/HeritageGallery";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "순교지 & 교회 소개",
  description: "병촌성결교회 66인 순교의 역사 타임라인, 66인 순교 및 안보기념관, 현재의 교회 소개",
};

export default function StoryPage() {
  return (
    <div className="pb-10">
      {/* Page Hero */}
      <section className="bg-surface border-b border-stone-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-bronze mb-3">
            02 · STORY &amp; HERITAGE
          </p>
          <h1 className="font-serif-kr text-3xl sm:text-4xl font-semibold text-ink leading-tight">
            순교지 &amp; 병촌성결교회 소개
          </h1>
          <p className="mt-4 text-base sm:text-lg text-ink-secondary max-w-2xl leading-relaxed">
            1950년 9월 27일, 한 마을 성도 66인이 믿음을 지키며 순교한 병촌의 역사와
            그 영성을 오늘로 이어가는 병촌성결교회의 이야기를 소개합니다.
          </p>

          <div className="mt-8 flex flex-wrap gap-2.5">
            <a
              href="#history"
              className="px-4 py-2 rounded-full bg-white border border-stone-border text-sm font-medium text-ink hover:border-olive hover:text-olive transition-colors"
            >
              병촌의 순교 역사
            </a>
            <a
              href="#heritage"
              className="px-4 py-2 rounded-full bg-white border border-stone-border text-sm font-medium text-ink hover:border-olive hover:text-olive transition-colors"
            >
              기념관 및 유적 안내
            </a>
            <a
              href="#church"
              className="px-4 py-2 rounded-full bg-white border border-stone-border text-sm font-medium text-ink hover:border-olive hover:text-olive transition-colors"
            >
              현재의 병촌성결교회
            </a>
          </div>
        </div>
      </section>

      {/* 1. MARTYRDOM HISTORY & TIMELINE */}
      <section id="history" className="scroll-mt-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-burgundy-soft text-burgundy text-xs font-semibold">
              <Flame className="w-3.5 h-3.5" />
              66인의 순교 이야기
            </span>
            <h2 className="font-serif-kr text-2xl sm:text-3xl font-semibold text-ink leading-snug">
              두려움 앞에서도 꺾이지 않은
              <br />
              온 가족, 온 교회의 믿음
            </h2>
            <p className="text-ink-secondary leading-relaxed">
              충남 논산 성동면 병촌 마을에 세워진 병촌성결교회는 한국전쟁 당시
              공산 치하의 극심한 박해 속에서도 예배와 신앙을 포기하지 않았습니다.
              1950년 9월 27일, 피난을 떠나지 않고 교회를 지키던 성도들과 가족 66인이
              어린아이부터 노년에 이르기까지 함께 순교의 잔을 마셨습니다.
            </p>
            <p className="text-ink-secondary leading-relaxed">
              단일 교회로서는 한국 기독교 역사상 유례없이 많은 성도가 한날한시에
              순교한 병촌의 역사는, 오늘 우리에게 &ldquo;무엇을 위해, 누구를 믿으며
              살아갈 것인가&rdquo;를 조용하지만 깊이 묻고 있습니다.
            </p>

            <figure className="rounded-2xl overflow-hidden border border-stone-border bg-white shadow-xs">
              <img
                src="/images/history-archive.jpg"
                alt="옛 병촌성결교회 예배당과 성도들의 역사 기록 사진"
                className="w-full h-auto object-cover"
              />
              <figcaption className="px-4 py-3 bg-surface/70 text-xs text-ink-muted border-t border-stone-border">
                역사 기록 사진 · 옛 병촌성결교회 예배당 앞에서 함께한 성도들
              </figcaption>
            </figure>

            <blockquote className="rounded-2xl bg-surface border-l-4 border-burgundy p-5 mt-4">
              <p className="font-serif-kr text-base text-ink leading-relaxed">
                &ldquo;네가 죽도록 충성하라 그리하면 내가 생명의 관을 네게 주리라&rdquo;
              </p>
              <footer className="mt-2 text-xs text-ink-muted">— 요한계시록 2장 10절</footer>
            </blockquote>
          </div>

          <div className="lg:col-span-7">
            <div className="relative pl-6 sm:pl-8 space-y-6 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-stone-border">
              {SITE_CONFIG.timeline.map((item) => {
                const isHighlight = "highlight" in item && item.highlight;
                return (
                  <div key={item.year} className="relative">
                    <span
                      className={`absolute -left-6 sm:-left-8 top-1.5 w-6 h-6 rounded-full border-4 border-canvas flex items-center justify-center ${
                        isHighlight ? "bg-burgundy" : "bg-bronze"
                      }`}
                    />
                    <div
                      className={`rounded-2xl p-5 sm:p-6 border ${
                        isHighlight
                          ? "bg-burgundy-soft/60 border-burgundy/30 shadow-xs"
                          : "bg-white border-stone-border"
                      }`}
                    >
                      <span
                        className={`inline-block font-serif-kr text-sm font-bold tracking-wide ${
                          isHighlight ? "text-burgundy" : "text-bronze"
                        }`}
                      >
                        {item.year}
                      </span>
                      <h3 className="font-serif-kr text-lg sm:text-xl font-semibold text-ink mt-1">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm sm:text-[15px] text-ink-secondary leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 my-20">
        <div className="pilgrimage-divider" />
      </div>

      {/* 2. MEMORIAL HALL & HERITAGE GALLERY */}
      <section id="heritage" className="scroll-mt-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2.5 mb-10">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-bronze">
            <Landmark className="w-4 h-4" />
            미리 보는 순례 코스
          </span>
          <h2 className="font-serif-kr text-2xl sm:text-3xl font-semibold text-ink">
            순교 기념관 및 유적 안내
          </h2>
          <p className="text-ink-muted">
            각 유적 카드를 클릭하시면 상세 안내와 추천 체류 시간을 확인하실 수 있습니다.
          </p>
        </div>

        <HeritageGallery />
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 my-20">
        <div className="pilgrimage-divider" />
      </div>

      {/* 3. CURRENT CHURCH INTRODUCTION */}
      <section id="church" className="scroll-mt-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white border border-stone-border overflow-hidden shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 relative min-h-[280px] bg-surface">
              <img
                src="/images/sanctuary-interior.jpg"
                alt="병촌성결교회 본당 내부"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-7 p-7 sm:p-10 space-y-6">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-olive">
                  <Sparkles className="w-3.5 h-3.5" />
                  순교의 영성을 잇는 현재의 교회
                </span>
                <h2 className="font-serif-kr text-2xl sm:text-3xl font-semibold text-ink">
                  오늘도 예배와 기도가 살아 숨 쉬는
                  <br />
                  {SITE_CONFIG.churchName}
                </h2>
              </div>

              <p className="text-ink-secondary leading-relaxed">
                병촌성결교회는 과거의 기억에만 머물지 않고, 순교자 선배들이 흘린
                기도의 씨앗 위에서 오늘도 지역 사회를 섬기며 전국에서 찾아오는
                순례객들과 함께 복음의 본질을 회복하는 살아있는 신앙 공동체입니다.
              </p>

              <div className="rounded-2xl bg-canvas border border-stone-border p-5">
                <h3 className="font-serif-kr text-base font-semibold text-ink flex items-center gap-2 mb-3.5">
                  <Clock className="w-4 h-4 text-bronze" />
                  정기 예배 시간 안내
                </h3>
                <div className="divide-y divide-stone-border/70 text-sm">
                  {SITE_CONFIG.worshipSchedule.map((item) => (
                    <div
                      key={item.name}
                      className="py-2.5 flex flex-wrap items-center justify-between gap-2"
                    >
                      <span className="font-medium text-ink">{item.name}</span>
                      <div className="flex items-center gap-3 text-ink-muted">
                        <span>{item.time}</span>
                        <span className="text-xs px-2 py-0.5 rounded-md bg-surface text-ink-secondary">
                          {item.place}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/reservation"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-olive text-white text-sm font-semibold hover:bg-olive-dark transition-colors"
                >
                  <CalendarCheck2 className="w-4 h-4" />
                  순교지 방문 예약하기
                </Link>
                <Link
                  href="/guide"
                  className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl border border-stone-border bg-white text-sm font-medium text-ink hover:bg-surface transition-colors"
                >
                  순례 코스 · 오시는 길 안내
                  <ArrowRight className="w-4 h-4 text-olive" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
