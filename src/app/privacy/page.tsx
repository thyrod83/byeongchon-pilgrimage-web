import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: "병촌성결교회 순교지 방문 예약 정보 보호 및 개인정보처리방침",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="bg-white rounded-3xl border border-stone-border p-8 sm:p-12 shadow-xs space-y-8">
        <div className="space-y-2 pb-6 border-b border-stone-border">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-olive">
            <ShieldCheck className="w-4 h-4" />
            PRIVACY POLICY
          </span>
          <h1 className="font-serif-kr text-2xl sm:text-3xl font-semibold text-ink">
            개인정보처리방침 (예약 정보 보호 안내)
          </h1>
          <p className="text-sm text-ink-muted">
            {SITE_CONFIG.churchName}({SITE_CONFIG.memorialName})은 순례객의 개인정보를 소중히 여기며, 「개인정보 보호법」을 준수합니다.
          </p>
        </div>

        <div className="space-y-6 text-sm sm:text-[15px] text-ink-secondary leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-serif-kr text-lg font-semibold text-ink">
              1. 수집하는 개인정보 항목 및 목적
            </h2>
            <p>
              교회는 순교지 방문 예약 접수, 해설사 배정, 예배실·식당·대형버스 주차 안내 및 예약 조회·변경·취소 확인을 위해 아래와 같은 최소한의 개인정보만을 수집합니다.
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>필수 항목: 대표자 성명, 대표자 휴대폰 번호, 방문 일시 및 인원</li>
              <li>선택 항목: 소속 교회/단체명, 이메일 주소, 요청 사항 및 기도 제목</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif-kr text-lg font-semibold text-ink">
              2. 개인정보의 보유 및 이용 기간
            </h2>
            <p>
              수집된 예약 정보는 방문 일정 완료 후 순례 통계 집계 및 사후 문의를 위해 <strong>최대 1년간</strong> 안전하게 보관한 뒤 지체 없이 파기합니다. 예약 취소 또는 별도 파기 요청 시 본인 확인 후 즉시 삭제합니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif-kr text-lg font-semibold text-ink">
              3. 제3자 제공 및 위탁 금지
            </h2>
            <p>
              {SITE_CONFIG.churchName}는 순례객의 개인정보를 법령상 근거 없이 외부 기관이나 제3자에게 제공·판매하지 않으며, 오직 순교지 방문 안내 및 목회적 중보기도 목적 내에서만 사용합니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif-kr text-lg font-semibold text-ink">
              4. 개인정보 보호 문의처
            </h2>
            <div className="rounded-2xl bg-surface p-5 space-y-1 text-sm">
              <p>
                <strong>담당 부서:</strong> {SITE_CONFIG.churchName} 사무실 ({SITE_CONFIG.contact.pilgrimageManager})
              </p>
              <p>
                <strong>전화번호:</strong> {SITE_CONFIG.contact.mainPhone} / 직통{" "}
                {SITE_CONFIG.contact.pilgrimageDirectPhone}
              </p>
              <p>
                <strong>주소:</strong> {SITE_CONFIG.address.road}
              </p>
            </div>
          </section>
        </div>

        <div className="pt-4 border-t border-stone-border">
          <Link
            href="/reservation"
            className="text-sm font-semibold text-olive hover:underline"
          >
            ← 방문 예약 화면으로 돌아가기
          </Link>
        </div>
      </div>
    </div>
  );
}
