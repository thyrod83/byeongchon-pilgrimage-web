"use client";

import { useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Phone,
  Search,
  Trash2,
  User,
  Users,
} from "lucide-react";
import { formatKoreanDate, formatPhone } from "@/lib/schedule";
import { TIME_SLOTS } from "@/lib/site-config";

export interface ReservationRecord {
  id: number;
  reservationCode: string;
  visitType: string;
  visitDate: string;
  timeSlot: string;
  visitorCount: number;
  leaderName: string;
  leaderPhone: string;
  leaderEmail: string | null;
  organization: string | null;
  needDocent: boolean;
  needWorshipRoom: boolean;
  needCafeteria: boolean;
  hasLargeBus: boolean;
  busCount: number;
  prayerRequest: string | null;
  status: string;
  cancelReason: string | null;
  createdAt: string;
}

export function ReservationLookup({ initialCode = "" }: { initialCode?: string }) {
  const [lookupMode, setLookupMode] = useState<"CODE" | "PHONE">("CODE");
  const [codeInput, setCodeInput] = useState(initialCode);
  const [nameInput, setNameInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<ReservationRecord[]>([]);
  const [searched, setSearched] = useState(false);

  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    visitDate: "",
    timeSlot: "10:00",
    visitorCount: 1,
    needDocent: false,
    needWorshipRoom: false,
    needCafeteria: false,
    hasLargeBus: false,
    busCount: 0,
    prayerRequest: "",
  });
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setActionMsg(null);
    setEditingCode(null);
    setLoading(true);
    setSearched(true);

    try {
      const params = new URLSearchParams();
      if (lookupMode === "CODE") {
        if (!codeInput.trim()) {
          setError("예약 번호를 입력해 주세요. (예: BC-20261230-1042)");
          setLoading(false);
          return;
        }
        params.set("code", codeInput.trim());
      } else {
        if (!nameInput.trim() || !phoneInput.trim()) {
          setError("대표자 성함과 휴대폰 번호를 모두 입력해 주세요.");
          setLoading(false);
          return;
        }
        params.set("name", nameInput.trim());
        params.set("phone", phoneInput.trim());
      }

      const res = await fetch(`/api/reservations/lookup?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        setResults([]);
        setError(json.error || "예약 내역을 찾을 수 없습니다.");
      } else {
        setResults(json.reservations || []);
      }
    } catch {
      setError("예약 조회 중 네트워크 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  function startEdit(item: ReservationRecord) {
    setActionMsg(null);
    setError(null);
    setEditingCode(item.reservationCode);
    setEditForm({
      visitDate: item.visitDate,
      timeSlot: item.timeSlot,
      visitorCount: item.visitorCount,
      needDocent: item.needDocent,
      needWorshipRoom: item.needWorshipRoom,
      needCafeteria: item.needCafeteria,
      hasLargeBus: item.hasLargeBus,
      busCount: item.busCount,
      prayerRequest: item.prayerRequest || "",
    });
  }

  async function handleUpdate(code: string) {
    setActionBusy(true);
    setError(null);
    setActionMsg(null);
    try {
      const res = await fetch(`/api/reservations/${encodeURIComponent(code)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE",
          ...editForm,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "예약 변경에 실패했습니다.");
      } else {
        setResults((prev) =>
          prev.map((r) => (r.reservationCode === code ? json.reservation : r))
        );
        setEditingCode(null);
        setActionMsg("예약 정보가 정상적으로 변경되었습니다.");
      }
    } catch {
      setError("예약 변경 중 오류가 발생했습니다.");
    } finally {
      setActionBusy(false);
    }
  }

  async function handleCancel(code: string) {
    const confirmed = window.confirm(
      "정말 이 방문 예약을 취소하시겠습니까? 취소하시면 해당 인원이 즉시 잔여 좌석으로 복구됩니다."
    );
    if (!confirmed) return;

    setActionBusy(true);
    setError(null);
    setActionMsg(null);
    try {
      const res = await fetch(`/api/reservations/${encodeURIComponent(code)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CANCEL",
          cancelReason: "순례객 온라인 취소",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "예약 취소에 실패했습니다.");
      } else {
        setResults((prev) =>
          prev.map((r) => (r.reservationCode === code ? json.reservation : r))
        );
        setEditingCode(null);
        setActionMsg("예약이 정상적으로 취소되었습니다.");
      }
    } catch {
      setError("예약 취소 중 오류가 발생했습니다.");
    } finally {
      setActionBusy(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-stone-border p-6 sm:p-8 shadow-xs">
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            type="button"
            onClick={() => {
              setLookupMode("CODE");
              setError(null);
            }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              lookupMode === "CODE"
                ? "bg-olive text-white"
                : "bg-surface text-ink-secondary hover:bg-stone-border/60"
            }`}
          >
            예약 번호로 조회
          </button>
          <button
            type="button"
            onClick={() => {
              setLookupMode("PHONE");
              setError(null);
            }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              lookupMode === "PHONE"
                ? "bg-olive text-white"
                : "bg-surface text-ink-secondary hover:bg-stone-border/60"
            }`}
          >
            성함 + 휴대폰 번호로 조회
          </button>
        </div>

        <form onSubmit={handleSearch} className="space-y-4">
          {lookupMode === "CODE" ? (
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">
                예약 번호
              </label>
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="예: BC-20261230-1042"
                className="w-full rounded-xl border border-stone-border bg-canvas/50 px-4 py-3 text-base focus:outline-none focus:border-olive focus:bg-white"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">
                  대표자 성함
                </label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="예: 김성결 목사"
                  className="w-full rounded-xl border border-stone-border bg-canvas/50 px-4 py-3 text-base focus:outline-none focus:border-olive focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">
                  대표자 휴대폰 번호
                </label>
                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(formatPhone(e.target.value))}
                  placeholder="010-0000-0000"
                  className="w-full rounded-xl border border-stone-border bg-canvas/50 px-4 py-3 text-base focus:outline-none focus:border-olive focus:bg-white"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-olive text-white font-semibold hover:bg-olive-dark transition-colors disabled:opacity-60"
          >
            <Search className="w-4 h-4" />
            {loading ? "조회 중..." : "예약 내역 조회하기"}
          </button>
        </form>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-burgundy-soft border border-burgundy/25 p-4 text-sm text-burgundy">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {actionMsg && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-olive-soft border border-olive/25 p-4 text-sm text-olive">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{actionMsg}</span>
          </div>
        )}
      </div>

      {searched && results.length > 0 && (
        <div className="space-y-4">
          {results.map((item) => {
            const isCancelled = item.status === "CANCELLED";
            const isEditing = editingCode === item.reservationCode;
            return (
              <div
                key={item.reservationCode}
                className="bg-white rounded-2xl border border-stone-border p-6 sm:p-7 shadow-xs space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-stone-border">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          isCancelled
                            ? "bg-stone-border text-ink-muted"
                            : "bg-olive-soft text-olive"
                        }`}
                      >
                        {isCancelled ? "예약 취소됨" : "예약 확정"}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-surface text-xs font-medium text-ink-secondary">
                        {item.visitType === "GROUP" ? "단체 / 교회 순례" : "개인 / 소규모 가족"}
                      </span>
                    </div>
                    <p className="font-mono text-lg font-bold text-ink">
                      {item.reservationCode}
                    </p>
                  </div>

                  {!isCancelled && !isEditing && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-border bg-white text-xs font-medium text-ink hover:bg-surface"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-olive" />
                        일정 · 인원 변경
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCancel(item.reservationCode)}
                        disabled={actionBusy}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-burgundy/30 bg-burgundy-soft/60 text-xs font-medium text-burgundy hover:bg-burgundy-soft"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        예약 취소
                      </button>
                    </div>
                  )}
                </div>

                {!isEditing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-4 h-4 text-bronze shrink-0" />
                      <span className="text-ink-muted">방문 일자:</span>
                      <strong className="text-ink">{formatKoreanDate(item.visitDate)}</strong>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-bronze shrink-0" />
                      <span className="text-ink-muted">방문 시간:</span>
                      <strong className="text-ink">{item.timeSlot}</strong>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Users className="w-4 h-4 text-bronze shrink-0" />
                      <span className="text-ink-muted">방문 인원:</span>
                      <strong className="text-ink">{item.visitorCount}명</strong>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <User className="w-4 h-4 text-bronze shrink-0" />
                      <span className="text-ink-muted">대표자:</span>
                      <strong className="text-ink">
                        {item.leaderName}
                        {item.organization ? ` (${item.organization})` : ""}
                      </strong>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Phone className="w-4 h-4 text-bronze shrink-0" />
                      <span className="text-ink-muted">연락처:</span>
                      <strong className="text-ink">{item.leaderPhone}</strong>
                    </div>
                    <div className="sm:col-span-2 flex flex-wrap gap-2 pt-1">
                      {item.needDocent && (
                        <span className="px-2.5 py-1 rounded-lg bg-olive-soft text-olive text-xs font-medium">
                          해설사 동행 신청
                        </span>
                      )}
                      {item.needWorshipRoom && (
                        <span className="px-2.5 py-1 rounded-lg bg-surface text-ink-secondary text-xs font-medium">
                          본당 예배실 이용 신청
                        </span>
                      )}
                      {item.needCafeteria && (
                        <span className="px-2.5 py-1 rounded-lg bg-surface text-ink-secondary text-xs font-medium">
                          식당 이용 문의
                        </span>
                      )}
                      {item.hasLargeBus && (
                        <span className="px-2.5 py-1 rounded-lg bg-surface text-ink-secondary text-xs font-medium">
                          대형버스 주차 ({item.busCount}대)
                        </span>
                      )}
                    </div>
                    {item.prayerRequest && (
                      <div className="sm:col-span-2 rounded-xl bg-canvas border border-stone-border p-4">
                        <p className="text-xs font-semibold text-bronze mb-1">
                          요청 사항 및 기도 제목
                        </p>
                        <p className="text-sm text-ink-secondary whitespace-pre-line">
                          {item.prayerRequest}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4 bg-canvas/70 rounded-xl p-5 border border-stone-border">
                    <h4 className="font-serif-kr font-semibold text-base text-ink">
                      예약 내용 변경
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-ink-muted mb-1">
                          방문 날짜
                        </label>
                        <input
                          type="date"
                          value={editForm.visitDate}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, visitDate: e.target.value }))
                          }
                          className="w-full rounded-lg border border-stone-border bg-white px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-ink-muted mb-1">
                          방문 시간
                        </label>
                        <select
                          value={editForm.timeSlot}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, timeSlot: e.target.value }))
                          }
                          className="w-full rounded-lg border border-stone-border bg-white px-3 py-2 text-sm"
                        >
                          {TIME_SLOTS.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-ink-muted mb-1">
                          방문 인원 (명)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={50}
                          value={editForm.visitorCount}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              visitorCount: Math.max(1, Number(e.target.value) || 1),
                            }))
                          }
                          className="w-full rounded-lg border border-stone-border bg-white px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 text-sm">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editForm.needDocent}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, needDocent: e.target.checked }))
                          }
                          className="accent-olive w-4 h-4"
                        />
                        해설사 동행
                      </label>
                      {item.visitType === "GROUP" && (
                        <>
                          <label className="inline-flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editForm.needWorshipRoom}
                              onChange={(e) =>
                                setEditForm((f) => ({
                                  ...f,
                                  needWorshipRoom: e.target.checked,
                                }))
                              }
                              className="accent-olive w-4 h-4"
                            />
                            예배실 이용
                          </label>
                          <label className="inline-flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editForm.needCafeteria}
                              onChange={(e) =>
                                setEditForm((f) => ({
                                  ...f,
                                  needCafeteria: e.target.checked,
                                }))
                              }
                              className="accent-olive w-4 h-4"
                            />
                            식당 이용 문의
                          </label>
                        </>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-ink-muted mb-1">
                        요청 사항 / 기도 제목
                      </label>
                      <textarea
                        rows={3}
                        value={editForm.prayerRequest}
                        onChange={(e) =>
                          setEditForm((f) => ({ ...f, prayerRequest: e.target.value }))
                        }
                        className="w-full rounded-lg border border-stone-border bg-white px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => handleUpdate(item.reservationCode)}
                        className="px-4 py-2 rounded-lg bg-olive text-white text-sm font-medium hover:bg-olive-dark disabled:opacity-60"
                      >
                        {actionBusy ? "저장 중..." : "변경 저장하기"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCode(null)}
                        className="px-4 py-2 rounded-lg border border-stone-border bg-white text-sm text-ink-secondary hover:bg-surface"
                      >
                        취소
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
