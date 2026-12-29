import Link from "next/link";
import { ExternalLink, MapPin, Phone, ShieldCheck, Youtube, Globe } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

export function Footer() {
  return (
    <footer className="bg-[#23211E] text-[#E6E0D6] border-t border-[#34302B] mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-olive text-white flex items-center justify-center">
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
                <p className="font-serif-kr text-lg font-semibold text-white">
                  {SITE_CONFIG.churchName}
                </p>
                <p className="text-xs text-[#BFB6A8]">{SITE_CONFIG.designation}</p>
              </div>
            </div>
            <p className="text-sm text-[#CFC7BA] leading-relaxed max-w-md">
              {SITE_CONFIG.tagline}. 1950년 9월 27일 신앙을 지킨 66인 순교자의 거룩한 발자취를 기억하며,
              찾아오시는 모든 순례객을 평안과 환대로 맞이합니다.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={SITE_CONFIG.links.mainWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-bronze" />
                병촌성결교회 본 홈페이지
                <ExternalLink className="w-3 h-3 opacity-70" />
              </a>
              <a
                href={SITE_CONFIG.links.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition-colors"
              >
                <Youtube className="w-3.5 h-3.5 text-[#E57373]" />
                YouTube 채널
                <ExternalLink className="w-3 h-3 opacity-70" />
              </a>
            </div>
          </div>

          <div className="md:col-span-4 space-y-3 text-sm">
            <h3 className="font-serif-kr font-semibold text-white text-base mb-3">
              오시는 길 및 순례 문의
            </h3>
            <div className="flex items-start gap-2.5 text-[#D8D1C5]">
              <MapPin className="w-4 h-4 mt-1 shrink-0 text-bronze" />
              <div>
                <p>{SITE_CONFIG.address.road}</p>
                <p className="text-xs text-[#A8A095]">({SITE_CONFIG.address.jibun})</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-[#D8D1C5]">
              <Phone className="w-4 h-4 mt-1 shrink-0 text-bronze" />
              <div className="space-y-1">
                <p>
                  <span className="text-[#A8A095] mr-2">교회사무실</span>
                  <a
                    href={`tel:${SITE_CONFIG.contact.mainPhone}`}
                    className="hover:text-white underline-offset-4 hover:underline"
                  >
                    {SITE_CONFIG.contact.mainPhone}
                  </a>
                </p>
                <p>
                  <span className="text-[#A8A095] mr-2">순례 담당 직통</span>
                  <a
                    href={`tel:${SITE_CONFIG.contact.pilgrimageDirectPhone}`}
                    className="font-medium text-white underline-offset-4 hover:underline"
                  >
                    {SITE_CONFIG.contact.pilgrimageDirectPhone}
                  </a>
                </p>
              </div>
            </div>
            <p className="text-xs text-[#A8A095] pt-1">
              안내 시간: {SITE_CONFIG.contact.officeHours}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3 text-sm">
            <h3 className="font-serif-kr font-semibold text-white text-base mb-3">
              빠른 메뉴
            </h3>
            <ul className="space-y-2 text-[#D8D1C5]">
              <li>
                <Link href="/story" className="hover:text-white transition-colors">
                  66인 순교 역사 · 기념관
                </Link>
              </li>
              <li>
                <Link href="/reservation" className="hover:text-white transition-colors">
                  순교지 방문 예약 / 조회
                </Link>
              </li>
              <li>
                <Link href="/guide#directions" className="hover:text-white transition-colors">
                  오시는 길 · 대형버스 안내
                </Link>
              </li>
              <li>
                <Link href="/community" className="hover:text-white transition-colors">
                  은혜 나눔 후기 · 방명록
                </Link>
              </li>
              <li className="pt-2 border-t border-white/10">
                <Link
                  href="/admin"
                  className="text-xs text-[#A8A095] hover:text-white transition-colors"
                >
                  교회사무실 예약 현황 (관리자)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A8A095]">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.churchName} · {SITE_CONFIG.memorialName}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/privacy"
              className="inline-flex items-center gap-1.5 text-[#E6E0D6] hover:text-white font-medium"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-bronze" />
              개인정보처리방침 (예약 정보 보호 안내)
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
