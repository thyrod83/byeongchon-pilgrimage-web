import { z } from "zod";
import { REVIEW_TAGS, SLOT_CAPACITY, TIME_SLOTS } from "./site-config";

const slotIds = TIME_SLOTS.map((s) => s.id) as [string, ...string[]];

export const createReservationSchema = z.object({
  visitType: z.enum(["INDIVIDUAL", "GROUP"]),
  visitDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "올바른 방문 날짜를 선택해 주세요."),
  timeSlot: z.enum(slotIds, { errorMap: () => ({ message: "올바른 시간대를 선택해 주세요." }) }),
  visitorCount: z.coerce
    .number()
    .int()
    .min(1, "방문 인원은 최소 1명 이상이어야 합니다.")
    .max(SLOT_CAPACITY, `한 회차 최대 ${SLOT_CAPACITY}명까지 예약할 수 있습니다.`),
  leaderName: z.string().trim().min(2, "대표자 성함을 2자 이상 입력해 주세요.").max(30),
  leaderPhone: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, "").length >= 9, "올바른 휴대폰 번호를 입력해 주세요."),
  leaderEmail: z
    .string()
    .trim()
    .email("올바른 이메일 형식이 아닙니다.")
    .optional()
    .or(z.literal("")),
  organization: z.string().trim().max(60).optional().or(z.literal("")),
  needDocent: z.boolean().default(false),
  needWorshipRoom: z.boolean().default(false),
  needCafeteria: z.boolean().default(false),
  hasLargeBus: z.boolean().default(false),
  busCount: z.coerce.number().int().min(0).max(5).default(0),
  prayerRequest: z.string().trim().max(500).optional().or(z.literal("")),
  agreedPrivacy: z.literal(true, {
    errorMap: () => ({ message: "개인정보 수집 및 이용에 동의해 주세요." }),
  }),
});

export const updateReservationSchema = z.object({
  action: z.enum(["UPDATE", "CANCEL"]),
  visitDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  timeSlot: z.enum(slotIds).optional(),
  visitorCount: z.coerce.number().int().min(1).max(SLOT_CAPACITY).optional(),
  organization: z.string().trim().max(60).optional().nullable(),
  needDocent: z.boolean().optional(),
  needWorshipRoom: z.boolean().optional(),
  needCafeteria: z.boolean().optional(),
  hasLargeBus: z.boolean().optional(),
  busCount: z.coerce.number().int().min(0).max(5).optional(),
  prayerRequest: z.string().trim().max(500).optional().nullable(),
  cancelReason: z.string().trim().max(200).optional().nullable(),
});

export const createReviewSchema = z.object({
  authorName: z.string().trim().min(2, "작성자 이름을 입력해 주세요.").max(25),
  organization: z.string().trim().max(50).optional().or(z.literal("")),
  tag: z.enum(REVIEW_TAGS),
  visitDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  title: z.string().trim().min(2, "제목을 입력해 주세요.").max(80),
  content: z.string().trim().min(10, "은혜 나눔 내용을 10자 이상 작성해 주세요.").max(2000),
  imageUrls: z.array(z.string().min(1)).max(3).default([]),
  password: z.string().trim().min(4, "삭제 확인용 비밀번호는 4자 이상 입력해 주세요.").max(20),
});

export const createGuestbookSchema = z.object({
  authorName: z.string().trim().min(1, "이름을 입력해 주세요.").max(25),
  organization: z.string().trim().max(40).optional().or(z.literal("")),
  message: z.string().trim().min(4, "한 줄 기도문이나 다짐을 4자 이상 남겨 주세요.").max(150),
});

export const createNoticeSchema = z.object({
  category: z.enum(["휴관안내", "특별순례", "일반공지"]),
  title: z.string().trim().min(2).max(100),
  content: z.string().trim().min(5).max(3000),
  isPinned: z.boolean().default(false),
});

export const createBlockedDateSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD 형식이어야 합니다."),
  reason: z.string().trim().min(2, "휴관 사유를 입력해 주세요.").max(100),
  isClosedAllDay: z.boolean().default(true),
});
