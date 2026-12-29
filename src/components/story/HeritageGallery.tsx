"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarCheck2, Clock, Expand, X } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

type Spot = (typeof SITE_CONFIG.heritageSpots)[number];

export function HeritageGallery() {
  const [selected, setSelected] = useState<Spot | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {SITE_CONFIG.heritageSpots.map((spot, idx) => (
          <article
            key={spot.id}
            onClick={() => setSelected(spot)}
            className="group cursor-pointer rounded-2xl bg-white border border-stone-border overflow-hidden hover:border-olive/50 hover:shadow-md transition-all"
          >
            <div className="relative h-56 sm:h-64 overflow-hidden bg-surface">
              <img
                src={spot.image}
                alt={spot.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-[#1F1D1A]/75 text-white text-xs font-medium backdrop-blur-xs">
                  코스 0{idx + 1}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 text-ink text-xs font-medium">
                  <Clock className="w-3 h-3 text-bronze" />
                  {spot.duration}
                </span>
              </div>
              <span className="absolute bottom-3.5 right-3.5 w-9 h-9 rounded-full bg-white/90 text-ink flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-xs">
                <Expand className="w-4 h-4" />
              </span>
            </div>
            <div className="p-6 space-y-2">
              <p className="text-xs font-medium text-bronze">{spot.subtitle}</p>
              <h3 className="font-serif-kr text-xl font-semibold text-ink group-hover:text-olive transition-colors">
                {spot.name}
              </h3>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {spot.shortDesc}
              </p>
              <p className="pt-2 text-xs font-semibold text-olive">
                자세히 보기 →
              </p>
            </div>
          </article>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-stone-border max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-64 sm:h-72 shrink-0 bg-surface">
              <img
                src={selected.image}
                alt={selected.name}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/75"
                aria-label="닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 sm:p-8 overflow-y-auto space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-bronze">{selected.subtitle}</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface text-xs font-medium text-ink-secondary">
                  <Clock className="w-3.5 h-3.5 text-bronze" />
                  추천 체류 {selected.duration}
                </span>
              </div>
              <h3 className="font-serif-kr text-2xl font-semibold text-ink">
                {selected.name}
              </h3>
              <p className="text-ink-secondary leading-relaxed text-[15px]">
                {selected.detailDesc}
              </p>
              <div className="pt-4 border-t border-stone-border flex flex-wrap items-center justify-between gap-3">
                <Link
                  href="/reservation"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-olive text-white text-sm font-medium hover:bg-olive-dark transition-colors"
                >
                  <CalendarCheck2 className="w-4 h-4" />
                  해설 동행 방문 예약하기
                </Link>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-xl border border-stone-border text-sm text-ink-secondary hover:bg-surface"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
