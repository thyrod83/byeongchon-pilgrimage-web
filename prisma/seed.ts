import { PrismaClient } from "@prisma/client";
import crypto from "node:crypto";

const prisma = new PrismaClient();

function hashPassword(plain: string): string {
  return crypto.createHash("sha256").update(`bc-pilgrimage:${plain}`).digest("hex");
}

function getDateOffset(offsetDays: number): string {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  kst.setUTCDate(kst.getUTCDate() + offsetDays);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, "0");
  const d = String(kst.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function findNextOpenDate(startOffset: number): string {
  let offset = startOffset;
  while (true) {
    const dateStr = getDateOffset(offset);
    const [y, m, d] = dateStr.split("-").map(Number);
    const weekday = new Date(y, m - 1, d).getDay();
    if (weekday !== 0 && weekday !== 1) {
      return dateStr;
    }
    offset++;
  }
}

async function main() {
  const existingNotices = await prisma.notice.count();
  if (existingNotices === 0) {
    await prisma.notice.createMany({
      data: [
        {
          category: "휴관안내",
          title: "[필독] 66인 순교 및 안보기념관 정기 휴관일 및 관람 시간 안내",
          content:
            "병촌성결교회 66인 순교 및 안보기념관은 매주 주일(일요일)과 월요일에 정기 휴관합니다.\n\n• 안내 시간: 화요일 ~ 토요일 오전 09:00 ~ 오후 17:00 (주일·월요일 제외)\n• 예약 회차: 10:00 / 11:30 / 14:00 / 15:30 (회차당 최대 50명)\n• 순례 문의 전화: 010-9787-6308\n• 주일에는 기념관 실내 관람 대신 병촌성결교회 주일예배(오전 9시, 11시) 참석 및 야외 순교기념탑 참배가 가능합니다.\n\n10인 이상 교회·단체 순례팀은 해설사 배정과 대형버스 주차 안내를 위해 최소 3일 전까지 사전 예약을 부탁드립니다.",
          isPinned: true,
        },
        {
          category: "특별순례",
          title: "동절기 순례객을 위한 따뜻한 차·휴게실 개방 및 안전 안내",
          content:
            "겨울철 병촌 순교지를 찾아주시는 순례객 여러분을 위해 기념관 1층 휴게실에 따뜻한 차와 음수대를 상시 준비해 두었습니다.\n\n눈이나 비가 오는 날 야외 순교기념탑으로 이동하실 때는 돌계단이 미끄러울 수 있으니 미끄럼 방지 신발을 착용해 주시기 바랍니다.",
          isPinned: true,
        },
        {
          category: "일반공지",
          title: "단체 순례팀 본당 예배실 및 식당 이용 사전 신청 안내",
          content:
            "순례 일정 중 본당에서 경건회나 결단 예배를 드리고자 하는 교회 단체는 예약 신청 시 '단체 / 교회 순례 방문' 유형을 선택하시고 [예배실 이용 신청] 항목에 체크해 주세요.\n\n교회 일정 확인 후 순례 담당 교역자가 개별 연락드려 사용 가능 시간과 음향 안내를 도와드립니다.",
          isPinned: false,
        },
        {
          category: "특별순례",
          title: "강경·논산 지역 성지순례 연계 코스 안내",
          content:
            "병촌성결교회(66인 순교기념관)는 강경성결교회, 강경 침례교회 최초 예배지 등 인근 논산·강경 기독교 유적지와 차량 15~20분 거리에 위치해 있습니다.\n\n하루 일정의 성지순례를 계획하실 때 오전 또는 오후 핵심 코스로 병촌 1시간 묵상 코스를 추천드립니다.",
          isPinned: false,
        },
      ],
    });
  }

  const existingReviews = await prisma.review.count();
  if (existingReviews === 0) {
    await prisma.review.createMany({
      data: [
        {
          authorName: "김은혜 집사",
          organization: "서울 신촌성결교회",
          tag: "단체",
          visitDate: getDateOffset(-12),
          title: "66인의 이름 앞에서 다시 붙잡은 십자가의 은혜",
          content:
            "교구 식구들 32명과 함께 대형버스를 타고 병촌성결교회를 찾았습니다. 해설사 집사님께서 1950년 9월 27일 그날 밤, 어린아이부터 할머니까지 한마음으로 찬송을 부르며 믿음을 지켰던 이야기를 들려주실 때 버스 안의 들뜬 마음이 온전히 경건한 눈물로 바뀌었습니다.\n\n본당에서 다 함께 무릎 꿇고 한국 교회와 다음 세대를 위해 기도했던 10분이 올해 가장 귀한 기억으로 남았습니다. 따뜻하게 맞아주신 교회 성도님들께 깊이 감사드립니다.",
          imageUrls: JSON.stringify(["/images/memorial-hall.jpg"]),
          amenCount: 28,
          passwordHash: hashPassword("1234"),
          isFeatured: true,
        },
        {
          authorName: "박준서 청년",
          organization: "대전 늘푸른교회 청년부",
          tag: "청년부",
          visitDate: getDateOffset(-8),
          title: "청년부 수련회 대신 선택한 순교지 순례, 잊지 못할 결단",
          content:
            "청년부 임원들과 함께 1시간 묵상 코스로 방문했습니다. 사진과 기록 속 순교자들 중 우리 또래의 젊은 청년들이 많았다는 사실에 한참 동안 발걸음을 떼지 못했습니다.\n\n편안한 신앙생활에 익숙해져 있던 제 모습을 돌아보며, 일상 속 작은 자리에서부터 정직하고 담대하게 그리스도인으로 살겠다고 다짐하고 돌아갑니다.",
          imageUrls: JSON.stringify(["/images/martyr-monument.jpg"]),
          amenCount: 21,
          passwordHash: hashPassword("1234"),
          isFeatured: true,
        },
        {
          authorName: "이정민 성도",
          organization: "천안 가족 순례",
          tag: "가족",
          visitDate: getDateOffset(-5),
          title: "초등학생 아이들과 걸은 병촌 묵상길",
          content:
            "주말을 맞아 초등학생 두 아이와 함께 가족 순례로 다녀왔습니다. 아이들에게는 조금 무겁지 않을까 걱정했는데, 기념관 전시가 차분하고 정갈하게 정리되어 있어 아이들도 진지하게 설명을 들었습니다.\n\n집으로 돌아오는 길에 아이가 '하나님을 끝까지 사랑한 할아버지, 할머니들처럼 용기 있게 살고 싶다'고 말해주어 부모로서 큰 감동을 받았습니다.",
          imageUrls: JSON.stringify(["/images/sanctuary-interior.jpg"]),
          amenCount: 19,
          passwordHash: hashPassword("1234"),
          isFeatured: true,
        },
        {
          authorName: "정요한 목사",
          organization: "수원 은광교회",
          tag: "목회자",
          visitDate: getDateOffset(-3),
          title: "목회의 초심을 회복한 고요한 오후의 기도",
          content:
            "새해 목회 계획을 세우기 전 홀로 조용히 병촌을 찾았습니다. 오후 햇살이 비추는 본당 끝자리에 앉아 한 시간 가까이 침묵 기도를 드리며, 주님께서 내게 맡기신 양 떼를 어떤 마음으로 섬겨야 하는지 다시 깊이 묻고 답을 얻었습니다.\n\n지치고 분주한 모든 목회자들과 성도님들께 꼭 한 번 걸어보시길 권하고 싶은 영성의 땅입니다.",
          imageUrls: JSON.stringify(["/images/memorial-interior.jpg"]),
          amenCount: 24,
          passwordHash: hashPassword("1234"),
          isFeatured: true,
        },
        {
          authorName: "최서연 성도",
          organization: "개인 방문",
          tag: "개인",
          visitDate: getDateOffset(-1),
          title: "조용히 홀로 걸어도 충분히 위로받는 곳",
          content:
            "혼자 예약하고 방문했는데도 안내해 주시는 분들이 반갑게 맞아주셔서 감사했습니다. 30분 요약 코스를 천천히 한 시간 넘게 둘러보며 마음에 쌓여 있던 염려를 내려놓고 평안을 얻었습니다.",
          imageUrls: JSON.stringify([]),
          amenCount: 11,
          passwordHash: hashPassword("1234"),
          isFeatured: false,
        },
      ],
    });
  }

  const existingGuestbook = await prisma.guestbook.count();
  if (existingGuestbook === 0) {
    await prisma.guestbook.createMany({
      data: [
        {
          authorName: "김하늘",
          organization: "청주서문교회",
          message: "66인 순교자의 믿음을 본받아 흔들리지 않는 예배자로 살겠습니다.",
          amenCount: 14,
        },
        {
          authorName: "오성훈 장로",
          organization: "인천 부평성결교회",
          message: "순교의 피 위에 세워진 이 땅의 교회가 다시 거룩함과 첫사랑을 회복하게 하소서.",
          amenCount: 18,
        },
        {
          authorName: "한소망",
          organization: "전주 청년",
          message: "두려움보다 크신 주님의 사랑을 기억하며 내일의 자리로 나아갑니다. 아멘.",
          amenCount: 9,
        },
        {
          authorName: "윤미경 권사",
          organization: "논산 가족방문",
          message: "우리 자녀와 손주 세대까지 이 아름다운 믿음의 유산이 온전히 흘러가기를 기도합니다.",
          amenCount: 12,
        },
        {
          authorName: "강도현",
          organization: "신대원 동기 모임",
          message: "복음의 증인으로 부름 받은 사명을 잊지 않겠습니다. 귀한 성지를 지켜주셔서 감사합니다.",
          amenCount: 15,
        },
      ],
    });
  }

  const existingReservations = await prisma.reservation.count();
  if (existingReservations === 0) {
    const openDay1 = findNextOpenDate(0);
    const openDay2 = findNextOpenDate(2);
    const openDay3 = findNextOpenDate(5);

    await prisma.reservation.createMany({
      data: [
        {
          reservationCode: `BC-${openDay1.replace(/-/g, "")}-1042`,
          visitType: "GROUP",
          visitDate: openDay1,
          timeSlot: "10:00",
          visitorCount: 28,
          leaderName: "김성결 목사",
          leaderPhone: "010-2345-6789",
          organization: "대전 중앙성결교회 여전도회",
          needDocent: true,
          needWorshipRoom: true,
          needCafeteria: false,
          hasLargeBus: true,
          busCount: 1,
          prayerRequest: "여전도회 회원들이 순교 영성을 깊이 체험하고 돌아가길 기도합니다.",
          status: "CONFIRMED",
        },
        {
          reservationCode: `BC-${openDay1.replace(/-/g, "")}-2087`,
          visitType: "GROUP",
          visitDate: openDay1,
          timeSlot: "14:00",
          visitorCount: 42,
          leaderName: "박믿음 전도사",
          leaderPhone: "010-3456-7890",
          organization: "세종 온누리교회 청년부",
          needDocent: true,
          needWorshipRoom: true,
          needCafeteria: true,
          hasLargeBus: true,
          busCount: 1,
          prayerRequest: "청년부 겨울 순례 일정입니다. 해설사 동행과 본당 기도 시간 부탁드립니다.",
          status: "CONFIRMED",
        },
        {
          reservationCode: `BC-${openDay1.replace(/-/g, "")}-3190`,
          visitType: "INDIVIDUAL",
          visitDate: openDay1,
          timeSlot: "15:30",
          visitorCount: 4,
          leaderName: "이소망",
          leaderPhone: "010-4567-8901",
          organization: "가족 방문",
          needDocent: true,
          needWorshipRoom: false,
          needCafeteria: false,
          hasLargeBus: false,
          busCount: 0,
          prayerRequest: "가족과 함께 조용히 묵상하고 기도하는 시간 되길 바랍니다.",
          status: "CONFIRMED",
        },
        {
          reservationCode: `BC-${openDay2.replace(/-/g, "")}-4412`,
          visitType: "GROUP",
          visitDate: openDay2,
          timeSlot: "11:30",
          visitorCount: 18,
          leaderName: "정사랑 집사",
          leaderPhone: "010-5678-9012",
          organization: "천안 갈릴리교회 소그룹",
          needDocent: true,
          needWorshipRoom: false,
          needCafeteria: false,
          hasLargeBus: false,
          busCount: 0,
          prayerRequest: "소그룹 순례입니다. 해설 안내 부탁드립니다.",
          status: "CONFIRMED",
        },
        {
          reservationCode: `BC-${openDay3.replace(/-/g, "")}-5521`,
          visitType: "INDIVIDUAL",
          visitDate: openDay3,
          timeSlot: "10:00",
          visitorCount: 2,
          leaderName: "최평안",
          leaderPhone: "010-6789-0123",
          organization: "",
          needDocent: false,
          needWorshipRoom: false,
          needCafeteria: false,
          hasLargeBus: false,
          busCount: 0,
          prayerRequest: "부부 함께 조용히 둘러보려 합니다.",
          status: "CONFIRMED",
        },
      ],
    });
  }

  const existingBlocked = await prisma.blockedDate.count();
  if (existingBlocked === 0) {
    const specialBlocked = findNextOpenDate(14);
    await prisma.blockedDate.create({
      data: {
        date: specialBlocked,
        reason: "기념관 전시물 정기 점검 및 내부 보수",
        isClosedAllDay: true,
      },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
