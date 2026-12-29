# 병촌성결교회 순교지 순례 웹 애플리케이션 (`byeongchon-pilgrimage-web`)

기독교대한성결교회 순교사적 제1호 **병촌성결교회 · 66인 순교 및 안보기념관**을 방문하는 개인·가족·교회 단체 순례객을 위한 전용 순례 안내 및 실시간 예약 웹 애플리케이션입니다.

## 기술 스택

- **Framework:** Next.js 15 (App Router, TypeScript)
- **Styling:** Tailwind CSS v4 (Warm Ivory & Stone · Deep Olive & Burgundy 영성 무드)
- **Database:** PostgreSQL + Prisma ORM (Vercel Marketplace의 Prisma Postgres / Neon / Supabase 지원)
- **Deployment:** Vercel (`icn1` 서울 리전, `vercel.json` + 자동 스키마/시드 빌드 스크립트 포함)

## 주요 기능

- **01. HOME (`/`)**: 히어로 섹션, 빠른 실행 버튼(방문 예약 / 오시는 길), DB 연동 오늘의 방문 현황(회차별 잔여 인원·휴관 시 다음 운영일 자동 안내), 베스트 순례 후기 미리보기
- **02. STORY (`/story`)**: 66인 순교 역사 타임라인, 순교기념관 및 유적 갤러리(상세 모달), 현재의 병촌성결교회 소개 및 예배 시간
- **03. RESERVATION (`/reservation`)**: 개인/단체 방문 유형 선택, 실시간 월간 예약 캘린더 & 시간대별 잔여 인원(`10:00·11:30·14:00·15:30`, 회차당 50명, 월·주일 휴관), 신청서 작성 및 예약번호 발급, 예약번호 또는 성함+연락처 기반 조회·변경·취소
- **04. GUIDE (`/guide`)**: 추천 순례 코스(30분 요약 / 1시간 묵상), 편의 시설 안내, 오시는 길(지도·대중교통·45인승 대형버스 진입로 안내), 자주 묻는 질문(FAQ)
- **05. COMMUNITY (`/community`)**: 사진 첨부 가능한 방문 후기(클라이언트 자동 압축 + Vercel 서버리스 호환 저장, 태그 필터 `#개인 #단체 #청년부 #가족 #목회자`, 아멘 공감, 비밀번호 삭제), 짧은 한 줄 기도 방명록, 공지사항
- **FOOTER & 개인정보처리방침 (`/privacy`)**: 교회 주소·직통 번호, 본 홈페이지/YouTube 링크, 예약 정보 보호 안내
- **관리자 간편 현황판 (`/admin`)**: 교회사무실용 예약 목록 조회/취소, 임시 휴관일 등록/해제, 공지사항 등록/고정/삭제 (인증 코드: `ADMIN_PASSCODE`, 기본값 `661950`)

## 배포 및 실행

- **Vercel + PostgreSQL 배포 가이드:** [`DEPLOY_VERCEL.md`](DEPLOY_VERCEL.md) 참고
- **로컬 실행:**
  1. `.env.example`을 복사해 `.env` 파일을 생성하고 PostgreSQL `DATABASE_URL`을 입력합니다.
  2. `npm install && npm run db:setup && npm run dev`

## 교회 연락처 · 주소 · 외부 링크 수정

모든 기본 텍스트, 전화번호, 주소, 예배 시간, 운영 회차 설정은 [`src/lib/site-config.ts`](src/lib/site-config.ts) 한 곳에서 쉽게 수정할 수 있습니다.
