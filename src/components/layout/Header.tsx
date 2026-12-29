"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CalendarCheck2, Menu, X } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

const NAV_ITEMS = [
  { href: "/", label: "홈", code: "01" },
  { href: "/story", label: "순교지·교회 소개", code: "02" },
  { href: "/reservation", label: "방문 예약", code: "03" },
  { href: "/guide", label: "이용 안내", code: "04" },
  { href: "/community", label: "은혜 나눔·후기", code: "05" },
];

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-canvas/95 backdrop-blur-md border-b border-stone-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-[72px] flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-3 group"
            onClick={() => setMobileOpen(false)}
          >
            <div className="w-9 h-9 rounded-full bg-olive text-white flex items-center justify-center shadow-sm group-hover:bg-olive-dark transition-colors">
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M12 3v18M7 8.5h10" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <p className="font-serif-kr font-semibold text-base sm:text-lg leading-tight text-ink tracking-tight">
                {SITE_CONFIG.churchName}
              </p>
              <p className="text-[11px] text-ink-muted tracking-wide">
                66인 순교지 순례 안내
              </p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="주 메뉴">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 py-2 rounded-lg text-[15px] font-medium transition-colors ${
                    isActive
                      ? "bg-olive-soft text-olive font-semibold"
                      : "text-ink-secondary hover:bg-surface hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <Link
              href="/reservation"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-olive text-white text-sm font-medium hover:bg-olive-dark transition-colors shadow-xs"
            >
              <CalendarCheck2 className="w-4 h-4" />
              방문 예약하기
            </Link>
          </div>

          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-stone-border bg-white text-ink hover:bg-surface"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "메뉴 닫기" : "메뉴 열기"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-stone-border bg-canvas px-4 py-4 space-y-2 shadow-lg">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                  isActive
                    ? "bg-olive-soft text-olive font-semibold"
                    : "text-ink-secondary hover:bg-surface"
                }`}
              >
                <span>{item.label}</span>
                <span className="text-xs text-ink-muted font-mono">{item.code}</span>
              </Link>
            );
          })}
          <div className="pt-2 border-t border-stone-border">
            <Link
              href="/reservation"
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-olive text-white font-medium hover:bg-olive-dark transition-colors"
            >
              <CalendarCheck2 className="w-4 h-4" />
              순교지 방문 예약하기
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
