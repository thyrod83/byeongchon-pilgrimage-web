import type { Metadata } from "next";
import { GuideInteractive } from "@/components/guide/GuideInteractive";

export const metadata: Metadata = {
  title: "순례객 이용 안내",
  description: "병촌성결교회 추천 순례 코스(30분/1시간), 편의시설, 오시는 길, 대형버스 진입로, FAQ 안내",
};

export default function GuidePage() {
  return (
    <div className="pb-16">
      <section className="bg-surface border-b border-stone-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-bronze mb-3">
            04 · PILGRIM GUIDE
          </p>
          <h1 className="font-serif-kr text-3xl sm:text-4xl font-semibold text-ink">
            순례객을 위한 이용 안내
          </h1>
          <p className="mt-3 text-base sm:text-lg text-ink-secondary max-w-2xl leading-relaxed">
            추천 순례 코스와 편의 시설, 자가용·대중교통·대형버스 오시는 길, 그리고 방문 전 자주 묻는 질문을 정리했습니다.
          </p>

          <div className="mt-7 flex flex-wrap gap-2.5">
            <a
              href="#courses"
              className="px-4 py-2 rounded-full bg-white border border-stone-border text-sm font-medium text-ink hover:border-olive hover:text-olive"
            >
              추천 순례 코스
            </a>
            <a
              href="#facilities"
              className="px-4 py-2 rounded-full bg-white border border-stone-border text-sm font-medium text-ink hover:border-olive hover:text-olive"
            >
              편의 시설
            </a>
            <a
              href="#directions"
              className="px-4 py-2 rounded-full bg-white border border-stone-border text-sm font-medium text-ink hover:border-olive hover:text-olive"
            >
              오시는 길 · 대형버스
            </a>
            <a
              href="#faq"
              className="px-4 py-2 rounded-full bg-white border border-stone-border text-sm font-medium text-ink hover:border-olive hover:text-olive"
            >
              자주 묻는 질문 (FAQ)
            </a>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14">
        <GuideInteractive />
      </div>
    </div>
  );
}
