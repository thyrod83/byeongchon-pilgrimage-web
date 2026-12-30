export const TIME_SLOTS = [
  { id: "10:00", label: "오전 10:00", period: "오전 1차", docentAvailable: true },
  { id: "11:30", label: "오전 11:30", period: "오전 2차", docentAvailable: true },
  { id: "14:00", label: "오후 2:00", period: "오후 1차", docentAvailable: true },
  { id: "15:30", label: "오후 3:30", period: "오후 2차", docentAvailable: true },
] as const;

export type TimeSlotId = (typeof TIME_SLOTS)[number]["id"];

export const SLOT_CAPACITY = 50;
export const CLOSED_WEEKDAYS = [0, 1] as const; // 0: 일요일(주일), 1: 월요일

export const REVIEW_TAGS = ["개인", "단체", "청년부", "가족", "목회자"] as const;
export type ReviewTag = (typeof REVIEW_TAGS)[number];

export const SITE_CONFIG = {
  churchName: "병촌성결교회",
  memorialName: "66인 순교 및 안보기념관",
  designation: "기독교대한성결교회 순교사적 제1호",
  tagline: "순교의 피 위에 세워진 영성의 땅, 병촌성결교회",
  subTagline: "1950년 9월 27일, 믿음을 지켜 순교한 66인의 신앙 유산을 오늘의 기도로 잇습니다.",
  address: {
    road: "충청남도 논산시 성동면 병촌길 96-10",
    jibun: "충청남도 논산시 성동면 개척리 228-1 일원",
    postalCode: "32908",
    navKeyword: "병촌성결교회 (또는 66인 순교기념관)",
    lat: 36.1746,
    lng: 127.0372,
  },
  contact: {
    mainPhone: "041-735-0066",
    pilgrimageDirectPhone: "010-6619-5092",
    pilgrimageManager: "순례 안내 담당 교역자",
    email: "pilgrimage@byeongchon.or.kr",
    officeHours: "화요일 ~ 토요일 09:30 ~ 17:00 (점심시간 12:30 ~ 13:30)",
    closedNotice: "매주 월요일 · 주일(일요일) 기념관 정기 휴관 (주일 예배 참석은 별도 환영)",
  },
  links: {
    mainWebsite: "https://byeongchon.example.org",
    youtube: "https://www.youtube.com/results?search_query=%EB%B3%91%EC%B4%8C%EC%84%B1%EA%B2%B0%EA%B5%90%ED%9A%8C",
    instagram: "https://www.instagram.com/",
    naverMap: "https://map.naver.com/p/search/%EB%B3%91%EC%B4%8C%EC%84%B1%EA%B2%B0%EA%B5%90%ED%9A%8C",
    kakaoMap: "https://map.kakao.com/?q=%EB%B3%91%EC%B4%8C%EC%84%B1%EA%B2%B0%EA%B5%90%ED%9A%8C",
  },
  worshipSchedule: [
    { name: "주일 1부 예배", time: "주일 오전 09:00", place: "본당 (대예배실)" },
    { name: "주일 2부 예배", time: "주일 오전 11:00", place: "본당 (대예배실)" },
    { name: "주일 오후 찬양예배", time: "주일 오후 02:00", place: "본당 (대예배실)" },
    { name: "수요 기도회", time: "수요일 오후 07:30", place: "본당" },
    { name: "새벽 기도회", time: "월~토 오전 05:00", place: "기도실" },
  ],
  timeline: [
    {
      year: "1932",
      title: "병촌 신앙 공동체의 시작",
      summary: "충남 논산 성동면 병촌 마을에 복음의 씨앗이 뿌려지고, 마을 주민들이 함께 모여 예배하는 성결의 공동체가 세워졌습니다.",
    },
    {
      year: "1950.09.27",
      title: "66인의 순교",
      summary: "한국전쟁의 참화 속에서도 신앙과 교회를 끝까지 지킨 병촌성결교회 성도 66인(어린아이부터 어르신까지 온 가족 포함)이 믿음을 고백하며 순교의 제물이 되었습니다.",
      highlight: true,
    },
    {
      year: "1951 ~ 1960s",
      title: "폐허 위에 다시 세워진 예배당",
      summary: "생존한 유가족과 지역 성도들이 눈물의 기도로 교회를 재건하고, 순교자들의 신앙 정신을 후대에 전하기 시작했습니다.",
    },
    {
      year: "1990s ~ 2000s",
      title: "순교기념탑 건립 및 순교사적 제1호 지정",
      summary: "순교자들의 숭고한 희생을 기리는 순교기념탑이 세워졌으며, 기독교대한성결교회 순교사적 제1호로 공식 지정되었습니다.",
    },
    {
      year: "2010s ~ 현재",
      title: "66인 순교 및 안보기념관 개관과 순례 사역",
      summary: "기념관 건립 이후 매년 전국의 교회와 청년, 성도들이 찾아와 순교의 영성을 묵상하고 한국 교회의 회복을 기도하는 성지로 이어지고 있습니다.",
    },
  ],
  heritageSpots: [
    {
      id: "memorial-hall",
      name: "66인 순교 및 안보기념관",
      subtitle: "붉은 기와 원형 지붕의 역사 전시 공간",
      duration: "약 25분",
      image: "/images/memorial-hall.jpg",
      shortDesc: "1950년 당시의 역사 자료, 순교자 66인의 기록과 유품, 증언 영상을 통해 그날의 믿음을 깊이 만나는 공간입니다.",
      detailDesc: "원형 기둥과 붉은 기와 지붕이 인상적인 66인 순교기념관에서는 한국전쟁 전후 병촌 교회의 역사와 66인 순교 사건의 전말을 시대순으로 살펴볼 수 있습니다. 해설사 동행 시 전시물 너머의 생생한 신앙 이야기를 함께 들으실 수 있습니다.",
    },
    {
      id: "memorial-interior",
      name: "66인 순교자 추모실",
      subtitle: "66인의 이름이 새겨진 경건한 원형 추모 공간",
      duration: "약 15분",
      image: "/images/memorial-interior.jpg",
      shortDesc: "원형 벽면을 따라 66인 순교자 한 분 한 분의 명패가 모셔진 실내 추모실로, 조용히 머물며 침묵 기도를 드리는 핵심 공간입니다.",
      detailDesc: "은은한 조명 아래 어린아이부터 장년 성도에 이르기까지 신앙을 지킨 66인 순교자의 성함을 하나씩 마주하며 묵상할 수 있습니다. 순례객들이 가장 깊은 울림과 신앙의 결단을 얻고 돌아가는 공간입니다.",
    },
    {
      id: "martyr-monument",
      name: "66인 순교기념탑 및 필그림 쉼터",
      subtitle: "하늘을 향한 六十六人殉敎紀念塔",
      duration: "약 15분",
      image: "/images/martyr-monument.jpg",
      shortDesc: "순교하신 66인 성도의 신앙을 기리는 기념탑 앞에서 참배하고, 바로 옆 필그림 쉼터에서 순례의 여운을 나눌 수 있습니다.",
      detailDesc: "교회 앞마당과 논산 들녘이 내려다보이는 자리에 우뚝 선 66인 순교기념탑에는 순교의 역사와 숭고한 정신이 새겨져 있습니다. 단체 순례 시 이곳에서 짧은 추모 기도와 기념사진을 남기기에 좋습니다.",
    },
    {
      id: "main-sanctuary",
      name: "병촌성결교회 본당 (예배당)",
      subtitle: "순교의 터 위에 울려 퍼지는 오늘의 찬양",
      duration: "약 15분",
      image: "/images/sanctuary-interior.jpg",
      shortDesc: "순교의 영성을 이어받아 오늘도 예배와 기도가 끊이지 않는 현재 병촌성결교회의 예배 공간입니다.",
      detailDesc: "단체 순례팀이 사전 예약을 통해 예배실을 신청하시면, 순례 일정 중 경건회나 결단 예배를 드릴 수 있습니다. 개인 순례객 또한 예배나 행사가 없는 시간에 조용히 앉아 기도하고 묵상하실 수 있습니다.",
    },
    {
      id: "martyr-stones",
      name: "순교자 추모비 및 기념 표지석",
      subtitle: "신앙의 흔적을 기억하는 야외 추모 동산",
      duration: "약 10분",
      image: "/images/martyr-stones.jpg",
      shortDesc: "푸른 잔디 위에 정성껏 조성된 순교자 추모석과 안내판을 따라 걸으며 가족 단위로 순교한 성도들의 이야기를 묵상합니다.",
      detailDesc: "교회 경내 야외 동산에 자리한 순교자 추모 표지석과 안내판은 당시 한 가족이 함께 믿음을 지키다 순교한 아픔과 영광을 생생히 전해 줍니다.",
    },
    {
      id: "pilgrimage-grounds",
      name: "병촌 성지 전경 및 묵상 동산",
      subtitle: "교회와 기념관이 어우러진 평화로운 순례길",
      duration: "약 10분",
      image: "/images/pilgrimage-grounds.jpg",
      shortDesc: "병촌성결교회 본당과 66인 순교기념관, 넓은 잔디 동산이 한눈에 펼쳐지는 경내 묵상길입니다.",
      detailDesc: "계절마다 꽃과 푸른 녹음이 어우러지는 평화로운 순례 경내입니다. 어르신과 어린이 동반 가족도 완만한 동선을 따라 천천히 걸으며 기도하고 쉼을 얻으실 수 있습니다.",
    },
  ],
  pilgrimageCourses: {
    short: {
      title: "30분 요약 코스",
      badge: "개인 · 짧은 일정 추천",
      totalTime: "약 30분",
      description: "인근 강경·논산 성지순례와 연계하여 핵심 유적과 기념관을 집중적으로 둘러보는 코스입니다.",
      steps: [
        { order: "01", title: "순교기념탑 참배 및 묵념", time: "5분", desc: "66인 순교자 명단을 살펴보며 짧은 추모 기도로 순례를 시작합니다." },
        { order: "02", title: "66인 순교 및 안보기념관 관람", time: "20분", desc: "핵심 역사 패널과 유품 전시, 요약 영상을 통해 병촌 순교의 역사를 이해합니다." },
        { order: "03", title: "본당 기도 및 방명록 작성", time: "5분", desc: "본당에서 개인 기도를 드린 뒤 순례 다짐을 방명록에 남깁니다." },
      ],
    },
    deep: {
      title: "1시간 묵상 코스",
      badge: "교회 단체 · 해설 동행 추천",
      totalTime: "약 60분",
      description: "해설사의 깊이 있는 설명과 영상 시청, 합심 기도까지 온전히 누리는 병촌 성지 표준 순례 코스입니다.",
      steps: [
        { order: "01", title: "환영 인사 및 순교 다큐멘터리 시청", time: "10분", desc: "기념관 영상실에서 병촌성결교회와 66인 순교의 역사적 배경을 함께 시청합니다." },
        { order: "02", title: "해설사와 함께하는 기념관 전시 관람", time: "25분", desc: "순교자들의 실제 가족사와 신앙 고백을 해설사의 안내로 깊이 있게 듣습니다." },
        { order: "03", title: "순교기념탑 및 묵상길 걷기", time: "15분", desc: "기념탑 앞에서 추모 기도를 드리고 경내 묵상길을 걸으며 침묵 묵상을 나눕니다." },
        { order: "04", title: "본당 결단 기도회 & 은혜 나눔", time: "10분", desc: "예배당에서 나라와 교회를 위해 합심 기도하고 단체 기념사진 및 방명록을 작성합니다." },
      ],
    },
  },
  facilities: [
    {
      id: "parking",
      title: "주차장 (승용차 · 대형버스)",
      status: "무료 이용 가능",
      description: "승용차 약 30대 및 45인승 대형 순례버스 2~3대 동시 주차가 가능합니다. 대형버스 방문 시 사전 예약란에 체크해 주시면 주차 안내를 도와드립니다.",
    },
    {
      id: "lounge",
      title: "필그림 쉼터 및 휴게실",
      status: "기념관 내 운영",
      description: "기념관 건물 내 마련된 순례객 쉼터(필그림 카페)에서 관람 전후로 잠시 쉬며 차를 나누고 은혜를 묵상하실 수 있습니다.",
    },
    {
      id: "restroom",
      title: "화장실 및 편의 동선",
      status: "기념관·교육관 내 위치",
      description: "기념관 1층과 교회 교육관에 깨끗한 남녀 화장실 및 장애인 편의 화장실이 구비되어 있으며, 경사로가 설치되어 있습니다.",
    },
    {
      id: "cafeteria",
      title: "식사 및 식당 이용 안내",
      status: "단체 사전 협의 필수",
      description: "기본적으로는 외부 식사를 권장하며, 20인 이상 단체 순례팀이 최소 1주 전 사전 문의·협의하실 경우 교회 식당 공간(도시락 지참 등) 이용 여부를 안내해 드립니다.",
    },
  ],
  faqs: [
    {
      q: "방문 시 복장이나 예복 규정이 따로 있나요?",
      a: "별도의 엄격한 예복 규정은 없으나, 순교자를 추모하고 예배하는 경건한 성지이므로 지나치게 화려하거나 노출이 심한 복장은 삼가 주시고 단정하고 편안한 차림(야외 기념탑 이동을 위한 편한 신발)을 권장합니다.",
    },
    {
      q: "기념관 내부에서 사진이나 영상 촬영이 가능한가요?",
      a: "야외 순교기념탑과 교회 전경은 자유롭게 촬영하실 수 있습니다. 기념관 내부 전시는 플래시(조명)를 끈 상태에서 비상업적 개인 기록용 촬영만 허용되며, 전시 영상물 녹화 및 타 순례객 얼굴이 노출되는 촬영은 자제해 주세요.",
    },
    {
      q: "비가 오거나 눈이 오는 날(우천 시)에도 관람할 수 있나요?",
      a: "네, 66인 순교 및 안보기념관과 본당은 실내 공간이므로 우천 시에도 정상 관람과 해설 안내가 가능합니다. 다만 야외 순교기념탑 참배를 위해 우산을 지참해 주시면 좋습니다.",
    },
    {
      q: "해설사 안내 비용이나 기념관 입장료가 있나요?",
      a: "입장료와 해설사 안내 비용은 모두 무료입니다. 다만 해설사 배정을 위해 방문 최소 2~3일 전까지 온라인 예약 또는 전화로 사전 신청해 주셔야 원활한 안내가 가능합니다.",
    },
    {
      q: "단체 순례 시 본당 예배실이나 식당을 사용할 수 있나요?",
      a: "예약 신청서의 '단체/교회 순례 방문' 유형에서 예배실 또는 식당 이용 신청에 체크해 주시면 교회 일정을 확인한 뒤 담당자가 개별 연락드려 확정 안내해 드립니다.",
    },
    {
      q: "주일(일요일)이나 월요일에도 기념관 관람이 가능한가요?",
      a: "매주 월요일과 주일은 기념관 정기 휴관일입니다. 단, 주일에는 병촌성결교회 주일 예배(오전 9시, 11시)에 함께 참석하실 수 있으며 야외 순교기념탑 참배는 상시 가능합니다.",
    },
  ],
} as const;
