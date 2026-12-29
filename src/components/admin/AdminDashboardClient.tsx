"use client";

import { useCallback, useState } from "react";
import {
  AlertCircle,
  Bus,
  CalendarOff,
  CheckCircle2,
  Lock,
  Megaphone,
  Pin,
  Plus,
  RefreshCw,
  Trash2,
  Users,
} from "lucide-react";
import { formatDateShort, formatKoreanDate } from "@/lib/schedule";
import type { ReservationRecord } from "@/components/reservation/ReservationLookup";

interface BlockedDateItem {
  id: number;
  date: string;
  reason: string;
  isClosedAllDay: boolean;
}

interface NoticeRecord {
  id: number;
  category: string;
  title: string;
  content: string;
  isPinned: boolean;
  createdAt: string;
}

interface OverviewData {
  today: string;
  stats: {
    todayVisitors: number;
    upcoming7dVisitors: number;
    upcomingGroupCount: number;
    totalConfirmedReservations: number;
    reviewCount: number;
    guestbookCount: number;
  };
  reservations: ReservationRecord[];
  blockedDates: BlockedDateItem[];
  notices: NoticeRecord[];
}

export function AdminDashboardClient() {
  const [passcode, setPasscode] = useState("");
  const [authedCode, setAuthedCode] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [data, setData] = useState<OverviewData | null>(null);
  const [activeTab, setActiveTab] = useState<"reservations" | "blocked" | "notices">(
    "reservations"
  );
  const [resFilter, setResFilter] = useState<"ALL" | "CONFIRMED" | "GROUP" | "CANCELLED">(
    "CONFIRMED"
  );

  // Blocked date form
  const [blockDate, setBlockDate] = useState("");
  const [blockReason, setBlockReason] = useState("");

  // Notice form
  const [noticeCategory, setNoticeCategory] = useState<"휴관안내" | "특별순례" | "일반공지">(
    "휴관안내"
  );
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeContent, setNoticeContent] = useState("");
  const [noticePinned, setNoticePinned] = useState(false);

  const [toast, setToast] = useState<string | null>(null);

  const loadOverview = useCallback(async (code: string) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/overview", {
        headers: { "x-admin-passcode": code },
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || "인증에 실패했습니다.");
        setAuthedCode(null);
        setData(null);
      } else {
        setAuthedCode(code);
        setData(json);
      }
    } catch {
      setAuthError("서버와 통신할 수 없습니다.");
    } finally {
      setLoading(false);
    }
  }, []);

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    await loadOverview(passcode.trim());
  }

  async function handleCancelReservation(code: string) {
    if (!authedCode) return;
    if (!window.confirm(`${code} 예약을 취소 처리하시겠습니까?`)) return;

    const res = await fetch(`/api/reservations/${encodeURIComponent(code)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CANCEL", cancelReason: "교회사무실 취소 처리" }),
    });
    if (res.ok) {
      flash("예약이 취소 처리되었습니다.");
      loadOverview(authedCode);
    }
  }

  async function handleAddBlockedDate(e: React.FormEvent) {
    e.preventDefault();
    if (!authedCode || !blockDate || !blockReason.trim()) return;

    const res = await fetch("/api/admin/blocked-dates", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": authedCode,
      },
      body: JSON.stringify({
        date: blockDate,
        reason: blockReason.trim(),
        isClosedAllDay: true,
      }),
    });
    if (res.ok) {
      setBlockDate("");
      setBlockReason("");
      flash("임시 휴관일이 등록되었습니다.");
      loadOverview(authedCode);
    }
  }

  async function handleDeleteBlockedDate(id: number) {
    if (!authedCode) return;
    const res = await fetch(`/api/admin/blocked-dates?id=${id}`, {
      method: "DELETE",
      headers: { "x-admin-passcode": authedCode },
    });
    if (res.ok) {
      flash("휴관일 지정이 해제되었습니다.");
      loadOverview(authedCode);
    }
  }

  async function handleAddNotice(e: React.FormEvent) {
    e.preventDefault();
    if (!authedCode || !noticeTitle.trim() || !noticeContent.trim()) return;

    const res = await fetch("/api/admin/notices", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": authedCode,
      },
      body: JSON.stringify({
        category: noticeCategory,
        title: noticeTitle.trim(),
        content: noticeContent.trim(),
        isPinned: noticePinned,
      }),
    });
    if (res.ok) {
      setNoticeTitle("");
      setNoticeContent("");
      setNoticePinned(false);
      flash("새 공지사항이 등록되었습니다.");
      loadOverview(authedCode);
    }
  }

  async function handleTogglePin(notice: NoticeRecord) {
    if (!authedCode) return;
    const res = await fetch("/api/admin/notices", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": authedCode,
      },
      body: JSON.stringify({ id: notice.id, isPinned: !notice.isPinned }),
    });
    if (res.ok) {
      loadOverview(authedCode);
    }
  }

  async function handleDeleteNotice(id: number) {
    if (!authedCode) return;
    if (!window.confirm("이 공지사항을 삭제하시겠습니까?")) return;
    const res = await fetch(`/api/admin/notices?id=${id}`, {
      method: "DELETE",
      headers: { "x-admin-passcode": authedCode },
    });
    if (res.ok) {
      flash("공지사항이 삭제되었습니다.");
      loadOverview(authedCode);
    }
  }

  if (!authedCode || !data) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <form
          onSubmit={handleLogin}
          className="bg-white rounded-3xl border border-stone-border p-8 shadow-sm space-y-5"
        >
          <div className="w-12 h-12 rounded-2xl bg-olive-soft text-olive flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="font-serif-kr text-2xl font-semibold text-ink">
              교회사무실 간편 현황 관리
            </h1>
            <p className="text-sm text-ink-muted">
              순례 담당 교역자 및 사무실 관리자 전용 화면입니다. 인증 코드를 입력해 주세요.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              관리자 인증 코드
            </label>
            <input
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="인증 코드 입력"
              className="w-full rounded-xl border border-stone-border bg-canvas/50 px-4 py-3 text-base focus:outline-none focus:border-olive focus:bg-white"
            />
            <p className="mt-1.5 text-xs text-ink-muted">
              로컬 기본 초기 코드: <code className="px-1.5 py-0.5 rounded bg-surface font-mono">661950</code> (.env의 ADMIN_PASSCODE에서 변경 가능)
            </p>
          </div>

          {authError && (
            <div className="rounded-xl bg-burgundy-soft p-3 text-xs text-burgundy flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-olive hover:bg-olive-dark text-white font-semibold transition-colors disabled:opacity-60"
          >
            {loading ? "확인 중..." : "현황판 들어가기"}
          </button>
        </form>
      </div>
    );
  }

  const filteredReservations = data.reservations.filter((r) => {
    if (resFilter === "CONFIRMED") return r.status === "CONFIRMED";
    if (resFilter === "CANCELLED") return r.status === "CANCELLED";
    if (resFilter === "GROUP") return r.status === "CONFIRMED" && r.visitType === "GROUP";
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase text-bronze">
            CHURCH OFFICE DASHBOARD
          </p>
          <h1 className="font-serif-kr text-2xl sm:text-3xl font-semibold text-ink mt-1">
            병촌성결교회 순례 예약 · 운영 현황판
          </h1>
          <p className="text-xs text-ink-muted mt-1">
            기준일: {formatKoreanDate(data.today)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadOverview(authedCode)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-border bg-white text-sm font-medium text-ink hover:bg-surface"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          새로고침
        </button>
      </div>

      {toast && (
        <div className="rounded-xl bg-olive-soft border border-olive/30 px-4 py-3 text-sm text-olive flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-stone-border p-5">
          <p className="text-xs text-ink-muted">오늘 방문 예정</p>
          <p className="font-serif-kr text-2xl font-bold text-olive mt-1">
            {data.stats.todayVisitors}명
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-border p-5">
          <p className="text-xs text-ink-muted">향후 7일 예약 인원</p>
          <p className="font-serif-kr text-2xl font-bold text-ink mt-1">
            {data.stats.upcoming7dVisitors}명
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-border p-5">
          <p className="text-xs text-ink-muted">예정된 교회·단체 순례</p>
          <p className="font-serif-kr text-2xl font-bold text-burgundy mt-1">
            {data.stats.upcomingGroupCount}팀
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-border p-5">
          <p className="text-xs text-ink-muted">후기 · 방명록 누적</p>
          <p className="font-serif-kr text-2xl font-bold text-ink mt-1">
            {data.stats.reviewCount} / {data.stats.guestbookCount}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("reservations")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold ${
            activeTab === "reservations"
              ? "bg-olive text-white"
              : "bg-white border border-stone-border text-ink-secondary"
          }`}
        >
          <Users className="w-4 h-4" />
          방문 예약 목록 ({data.reservations.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("blocked")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold ${
            activeTab === "blocked"
              ? "bg-olive text-white"
              : "bg-white border border-stone-border text-ink-secondary"
          }`}
        >
          <CalendarOff className="w-4 h-4" />
          임시 휴관일 관리 ({data.blockedDates.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("notices")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold ${
            activeTab === "notices"
              ? "bg-olive text-white"
              : "bg-white border border-stone-border text-ink-secondary"
          }`}
        >
          <Megaphone className="w-4 h-4" />
          공지사항 관리 ({data.notices.length})
        </button>
      </div>

      {/* PANEL 1: RESERVATIONS */}
      {activeTab === "reservations" && (
        <div className="bg-white rounded-2xl border border-stone-border overflow-hidden shadow-xs">
          <div className="p-4 border-b border-stone-border flex flex-wrap gap-2">
            {(
              [
                ["CONFIRMED", "예약 확정"],
                ["GROUP", "단체 순례만"],
                ["ALL", "전체 보기"],
                ["CANCELLED", "취소 건"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setResFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                  resFilter === key
                    ? "bg-olive-soft text-olive font-semibold"
                    : "bg-surface text-ink-secondary"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-surface/70 text-xs text-ink-muted border-b border-stone-border">
                <tr>
                  <th className="px-4 py-3">방문 일시</th>
                  <th className="px-4 py-3">예약 번호 / 유형</th>
                  <th className="px-4 py-3">대표자 / 소속</th>
                  <th className="px-4 py-3">인원</th>
                  <th className="px-4 py-3">요청 옵션</th>
                  <th className="px-4 py-3">상태 / 관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-border">
                {filteredReservations.map((r) => (
                  <tr key={r.id} className="hover:bg-canvas/50">
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="font-semibold text-ink">{r.visitDate}</p>
                      <p className="text-xs text-ink-muted">{r.timeSlot}</p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="font-mono text-xs font-semibold text-olive">
                        {r.reservationCode}
                      </p>
                      <span className="inline-block mt-0.5 text-xs text-ink-muted">
                        {r.visitType === "GROUP" ? "단체/교회" : "개인/가족"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-ink">
                        {r.leaderName}
                        {r.organization ? ` (${r.organization})` : ""}
                      </p>
                      <p className="text-xs text-ink-muted">{r.leaderPhone}</p>
                      {r.prayerRequest && (
                        <p className="text-xs text-bronze mt-1 max-w-xs truncate" title={r.prayerRequest}>
                          기도/요청: {r.prayerRequest}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-semibold whitespace-nowrap">
                      {r.visitorCount}명
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {r.needDocent && (
                          <span className="px-2 py-0.5 rounded bg-olive-soft text-olive text-[11px]">
                            해설
                          </span>
                        )}
                        {r.needWorshipRoom && (
                          <span className="px-2 py-0.5 rounded bg-surface text-ink-secondary text-[11px]">
                            예배실
                          </span>
                        )}
                        {r.needCafeteria && (
                          <span className="px-2 py-0.5 rounded bg-surface text-ink-secondary text-[11px]">
                            식당문의
                          </span>
                        )}
                        {r.hasLargeBus && (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-burgundy-soft text-burgundy text-[11px]">
                            <Bus className="w-3 h-3" />
                            버스 {r.busCount}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {r.status === "CONFIRMED" ? (
                        <button
                          type="button"
                          onClick={() => handleCancelReservation(r.reservationCode)}
                          className="text-xs px-2.5 py-1 rounded-lg border border-burgundy/30 text-burgundy hover:bg-burgundy-soft"
                        >
                          취소 처리
                        </button>
                      ) : (
                        <span className="text-xs text-ink-muted">취소됨</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredReservations.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-ink-muted">
                      해당 조건의 예약 내역이 없습니다.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PANEL 2: BLOCKED DATES */}
      {activeTab === "blocked" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddBlockedDate}
            className="lg:col-span-5 bg-white rounded-2xl border border-stone-border p-6 space-y-4 h-fit"
          >
            <h2 className="font-serif-kr text-lg font-semibold text-ink">
              임시 휴관일 지정
            </h2>
            <p className="text-xs text-ink-muted">
              매주 월요일·주일은 자동으로 정기 휴관 처리됩니다. 교회 특별 행사나 시설 보수일만 추가로 지정하세요.
            </p>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">날짜</label>
              <input
                type="date"
                required
                value={blockDate}
                onChange={(e) => setBlockDate(e.target.value)}
                className="w-full rounded-xl border border-stone-border bg-canvas/50 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">휴관 사유</label>
              <input
                type="text"
                required
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder="예: 기념관 전시물 보수 및 내부 청소"
                className="w-full rounded-xl border border-stone-border bg-canvas/50 px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-olive text-white text-sm font-semibold hover:bg-olive-dark"
            >
              <Plus className="w-4 h-4" />
              휴관일 등록
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-border divide-y divide-stone-border overflow-hidden">
            {data.blockedDates.map((b) => (
              <div
                key={b.id}
                className="p-4 sm:p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold text-ink">{formatKoreanDate(b.date)}</p>
                  <p className="text-sm text-ink-muted">{b.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteBlockedDate(b.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-border text-xs text-burgundy hover:bg-burgundy-soft"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  해제
                </button>
              </div>
            ))}
            {data.blockedDates.length === 0 && (
              <div className="p-8 text-center text-sm text-ink-muted">
                등록된 임시 휴관일이 없습니다.
              </div>
            )}
          </div>
        </div>
      )}

      {/* PANEL 3: NOTICES */}
      {activeTab === "notices" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddNotice}
            className="lg:col-span-5 bg-white rounded-2xl border border-stone-border p-6 space-y-4 h-fit"
          >
            <h2 className="font-serif-kr text-lg font-semibold text-ink">
              새 공지사항 등록
            </h2>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">분류</label>
              <select
                value={noticeCategory}
                onChange={(e) =>
                  setNoticeCategory(e.target.value as "휴관안내" | "특별순례" | "일반공지")
                }
                className="w-full rounded-xl border border-stone-border bg-canvas/50 px-3.5 py-2.5 text-sm"
              >
                <option value="휴관안내">휴관안내</option>
                <option value="특별순례">특별순례</option>
                <option value="일반공지">일반공지</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">제목</label>
              <input
                type="text"
                required
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                placeholder="공지 제목을 입력하세요"
                className="w-full rounded-xl border border-stone-border bg-canvas/50 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">내용</label>
              <textarea
                rows={4}
                required
                value={noticeContent}
                onChange={(e) => setNoticeContent(e.target.value)}
                placeholder="공지 상세 내용을 입력하세요"
                className="w-full rounded-xl border border-stone-border bg-canvas/50 px-3.5 py-2.5 text-sm"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={noticePinned}
                onChange={(e) => setNoticePinned(e.target.checked)}
                className="accent-olive w-4 h-4"
              />
              상단 필독 공지로 고정 (홈 상단 배너 노출)
            </label>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-olive text-white text-sm font-semibold hover:bg-olive-dark"
            >
              <Plus className="w-4 h-4" />
              공지사항 등록
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-border divide-y divide-stone-border overflow-hidden">
            {data.notices.map((n) => (
              <div key={n.id} className="p-5 flex items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {n.isPinned && (
                      <span className="px-2 py-0.5 rounded bg-burgundy text-white text-[11px] font-semibold">
                        필독
                      </span>
                    )}
                    <span className="text-xs text-ink-muted">{n.category}</span>
                    <span className="text-xs text-ink-muted">
                      · {formatDateShort(n.createdAt)}
                    </span>
                  </div>
                  <p className="font-semibold text-ink">{n.title}</p>
                  <p className="text-xs text-ink-muted line-clamp-2">{n.content}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleTogglePin(n)}
                    className={`p-2 rounded-lg border text-xs ${
                      n.isPinned
                        ? "border-burgundy/30 bg-burgundy-soft text-burgundy"
                        : "border-stone-border text-ink-muted hover:bg-surface"
                    }`}
                    title="상단 고정 전환"
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteNotice(n.id)}
                    className="p-2 rounded-lg border border-stone-border text-ink-muted hover:text-burgundy hover:bg-burgundy-soft"
                    title="공지 삭제"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
