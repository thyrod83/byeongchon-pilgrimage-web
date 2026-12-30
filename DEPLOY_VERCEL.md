# 병촌성결교회 순교지 순례 웹 — GitHub 연동 및 Vercel + PostgreSQL 배포 가이드

본 프로젝트는 **Vercel (서울 리전 `icn1`) + PostgreSQL (Prisma Postgres / Neon / Supabase)** 환경에 바로 배포할 수 있도록 설정되어 있습니다.

---

## 1단계: GitHub에 새 저장소 만들고 올리기

1. [GitHub](https://github.com/new)에서 새 저장소(Repository)를 생성합니다.
   - Repository name 예시: `byeongchon-pilgrimage-web`
   - 공개 여부: **Private**(비공개) 또는 Public 모두 Vercel 연동 가능
   - *Initialize this repository with README/gitignore* 는 **체크하지 말고** 빈 저장소로 생성하세요.
2. 프로젝트 폴더에서 아래 명령어를 실행해 코드를 푸시합니다.

```powershell
cd C:\Users\ipch3\.gemini\antigravity\scratch\byeongchon-pilgrimage-web
git remote add origin https://github.com/<내-GitHub-아이디>/byeongchon-pilgrimage-web.git
git branch -M main
git push -u origin main
```

---

## 2단계: Vercel 프로젝트 연결 및 PostgreSQL DB 생성 (무료)

1. [Vercel 대시보드](https://vercel.com/new)에 GitHub 계정으로 로그인합니다.
2. **Import Git Repository**에서 `byeongchon-pilgrimage-web` 저장소를 선택하고 **Import**를 클릭합니다.
3. **Environment Variables**에 아래 관리자 코드를 추가합니다(원하시는 숫자로 변경 가능):
   - Key: `ADMIN_PASSCODE` / Value: `661950`
4. **Deploy**를 눌러 1차 배포를 완료합니다. (아직 DB를 연결하기 전이어도 빌드가 정상 통과되도록 안전 처리되어 있습니다.)
5. 생성된 프로젝트 상단 메뉴에서 **Storage** 탭 → **Create Database**를 클릭합니다.
   - 추천: **Prisma Postgres** 또는 **Neon (Serverless Postgres)** 중 무료(Free) 플랜 선택
   - 데이터베이스 리전: **Asia Pacific / Seoul (`ap-northeast-2`)** 또는 Tokyo 권장
   - 생성 완료 시 `DATABASE_URL` 환경변수가 프로젝트에 자동으로 연결됩니다.
6. 프로젝트 상단 **Deployments** 탭 → 최신 배포의 우측 `⋯` 메뉴 → **Redeploy**를 클릭합니다.
   - 배포 과정에서 `scripts/vercel-build.mjs`가 자동으로 **`prisma db push` (테이블 생성)** 와 **`prisma/seed.ts` (초기 공지·후기·방명록·예시 예약 데이터 등록)** 를 실행합니다!

> **참고:** 배포 후 `https://byeongchon-pilgrimage-web.vercel.app` (또는 Vercel이 발급한 주소)로 접속하시면 실시간 예약, 후기 사진 첨부, 방명록, `/admin` 현황판이 모두 정상 동작합니다.

---

## 3단계: 교회 측에 카카오톡으로 보낼 검토 안내 메시지 (복사해서 사용하세요)

```text
목사님(장로님/담당자님), 안녕하세요.
병촌성결교회 66인 순교지 순례 안내 및 방문 예약 홈페이지 1차 시안을 제작하여 공유드립니다.

▶ 시안 확인 링크 (PC / 스마트폰 모두 가능)
https://<배포된-Vercel-주소>

[주요 확인 메뉴]
1. 첫 화면(홈): 히어로, 오늘의 방문 가능 시간 현황, 베스트 순례 후기
2. 순교지·교회 소개: 66인 순교 역사 타임라인, 기념관·유적 미리보기, 예배 시간
3. 방문 예약: 개인/단체 선택 → 실시간 캘린더 예약 → 예약번호 발급 및 조회·변경·취소
4. 이용 안내: 30분/1시간 추천 코스, 편의시설, 오시는 길(대형버스 진입로 안내), FAQ
5. 은혜 나눔·후기: 사진 첨부 방문 후기, 한 줄 기도 방명록, 공지사항
6. 교회사무실 현황판(관리자): https://<배포된-Vercel-주소>/admin
   (임시 인증 코드: 661950 — 예약 목록 확인, 임시 휴관일 및 공지 등록 가능)

[검토 시 확인 부탁드리는 사항]
① 전달받은 실제 병촌성결교회·순교기념관·순교기념탑·역사 기록 사진 배치 및 추가 교체 희망 사진 여부
② 66인 순교 역사 연대기 문구 및 예배 시간 정확성
③ 공식 도로명 주소, 대표 전화, 순례 담당자 직통 번호, 기존 본 홈페이지/유튜브 링크
④ 운영 시간 기준 (화~토 10:00 / 11:30 / 14:00 / 15:30, 회차당 50명, 월·주일 휴관)

직접 예약과 후기 작성도 테스트해 보실 수 있도록 열어 두었습니다.
살펴보시고 수정이 필요한 부분을 편하게 말씀해 주시면 바로 반영하겠습니다!
```
