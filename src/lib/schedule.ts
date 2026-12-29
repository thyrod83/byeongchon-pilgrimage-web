import { CLOSED_WEEKDAYS, SLOT_CAPACITY, TIME_SLOTS } from "./site-config";

export function getKstTodayString(baseDate = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(baseDate);
}

export function getKstMonthString(baseDate = new Date()): string {
  return getKstTodayString(baseDate).slice(0, 7);
}

export function parseDateString(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function isRegularClosedDay(dateStr: string): boolean {
  const day = parseDateString(dateStr).getDay();
  return (CLOSED_WEEKDAYS as readonly number[]).includes(day);
}

export function getClosedDayLabel(dateStr: string): string | null {
  const day = parseDateString(dateStr).getDay();
  if (day === 0) return "주일(일요일) 기념관 정기 휴관";
  if (day === 1) return "매주 월요일 정기 휴관";
  return null;
}

export function formatKoreanDate(dateStr: string): string {
  const date = parseDateString(dateStr);
  const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const w = weekdays[date.getDay()];
  return `${y}년 ${m}월 ${d}일 (${w})`;
}

export function formatDateShort(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}.${m}.${d}`;
}

export function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function formatPhone(raw: string): string {
  const digits = normalizePhone(raw).slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  if (digits.length === 10 && digits.startsWith("02")) {
    return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

export function generateReservationCode(visitDate: string): string {
  const compact = visitDate.replace(/-/g, "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `BC-${compact}-${rand}`;
}

export function getMonthDateStrings(monthStr: string): string[] {
  const [year, month] = monthStr.split("-").map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  const result: string[] = [];
  for (let day = 1; day <= daysInMonth; day++) {
    result.push(`${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
  }
  return result;
}

export function addDays(dateStr: string, offset: number): string {
  const d = parseDateString(dateStr);
  d.setDate(d.getDate() + offset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export interface SlotAvailability {
  timeSlot: string;
  label: string;
  period: string;
  capacity: number;
  bookedCount: number;
  remainingCount: number;
  status: "AVAILABLE" | "LIMITED" | "FULL" | "CLOSED";
  docentAvailable: boolean;
}

export function buildDaySlots(
  dateStr: string,
  bookedBySlot: Map<string, number>,
  blockedReason?: string | null
): SlotAvailability[] {
  const regularReason = getClosedDayLabel(dateStr);
  const isClosed = Boolean(blockedReason || regularReason);

  return TIME_SLOTS.map((slot) => {
    const bookedCount = bookedBySlot.get(slot.id) ?? 0;
    const remainingCount = isClosed ? 0 : Math.max(0, SLOT_CAPACITY - bookedCount);
    let status: SlotAvailability["status"] = "AVAILABLE";
    if (isClosed) {
      status = "CLOSED";
    } else if (remainingCount === 0) {
      status = "FULL";
    } else if (remainingCount <= 10) {
      status = "LIMITED";
    }

    return {
      timeSlot: slot.id,
      label: slot.label,
      period: slot.period,
      capacity: SLOT_CAPACITY,
      bookedCount,
      remainingCount,
      status,
      docentAvailable: !isClosed && slot.docentAvailable,
    };
  });
}
