"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  BookHeart,
  ChevronDown,
  Feather,
  Heart,
  ImagePlus,
  Megaphone,
  PenLine,
  Pin,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { formatDateShort } from "@/lib/schedule";
import { REVIEW_TAGS, type ReviewTag } from "@/lib/site-config";

export interface ReviewItem {
  id: number;
  authorName: string;
  organization: string | null;
  tag: string;
  visitDate: string | null;
  title: string;
  content: string;
  imageUrls: string[];
  amenCount: number;
  isFeatured: boolean;
  createdAt: string;
}

export interface GuestbookItem {
  id: number;
  authorName: string;
  organization: string | null;
  message: string;
  amenCount: number;
  createdAt: string;
}

export interface NoticeItem {
  id: number;
  category: string;
  title: string;
  content: string;
  isPinned: boolean;
  createdAt: string;
}

interface Props {
  initialReviews: ReviewItem[];
  initialGuestbook: GuestbookItem[];
  initialNotices: NoticeItem[];
}

export function CommunityClient({
  initialReviews,
  initialGuestbook,
  initialNotices,
}: Props) {
  const searchParams = useSearchParams();
  const initialTabParam = searchParams.get("tab");
  const initialReviewId = searchParams.get("review");

  const [tab, setTab] = useState<"reviews" | "guestbook" | "notices">(
    initialTabParam === "guestbook"
      ? "guestbook"
      : initialTabParam === "notices"
        ? "notices"
        : "reviews"
  );

  // Reviews state
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [selectedTag, setSelectedTag] = useState<string>("전체");
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [detailReview, setDetailReview] = useState<ReviewItem | null>(() => {
    if (!initialReviewId) return null;
    return initialReviews.find((r) => String(r.id) === initialReviewId) || null;
  });
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showDeleteBox, setShowDeleteBox] = useState(false);

  // Review Write Modal
  const [writeOpen, setWriteOpen] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    authorName: "",
    organization: "",
    tag: "개인" as ReviewTag,
    visitDate: "",
    title: "",
    content: "",
    password: "",
  });
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  // Guestbook state
  const [guestbook, setGuestbook] = useState<GuestbookItem[]>(initialGuestbook);
  const [gbName, setGbName] = useState("");
  const [gbOrg, setGbOrg] = useState("");
  const [gbMessage, setGbMessage] = useState("");
  const [gbError, setGbError] = useState<string | null>(null);
  const [gbSubmitting, setGbSubmitting] = useState(false);

  // Notices state
  const [notices] = useState<NoticeItem[]>(initialNotices);
  const [openNoticeId, setOpenNoticeId] = useState<number | null>(
    initialNotices[0]?.id ?? null
  );

  async function fetchReviews(tagVal: string, qVal: string) {
    setLoadingReviews(true);
    try {
      const params = new URLSearchParams();
      if (tagVal !== "전체") params.set("tag", tagVal);
      if (qVal.trim()) params.set("q", qVal.trim());
      const res = await fetch(`/api/reviews?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        setReviews(json.reviews || []);
      }
    } finally {
      setLoadingReviews(false);
    }
  }

  useEffect(() => {
    fetchReviews(selectedTag, searchQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTag]);

  async function compressImageForUpload(file: File): Promise<File> {
    if (file.size <= 350 * 1024) return file;
    return new Promise((resolve) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            resolve(new File([blob], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" }));
          },
          "image/jpeg",
          0.8
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      };
      img.src = objectUrl;
    });
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remainingSlots = 3 - uploadedImages.length;
    if (remainingSlots <= 0) {
      setReviewError("사진은 최대 3장까지 첨부할 수 있습니다.");
      return;
    }

    setUploadingImage(true);
    setReviewError(null);
    try {
      const toUpload = Array.from(files).slice(0, remainingSlots);
      const urls: string[] = [];
      for (const rawFile of toUpload) {
        const file = await compressImageForUpload(rawFile);
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const json = await res.json();
        if (!res.ok) {
          setReviewError(json.error || "이미지 업로드에 실패했습니다.");
          break;
        }
        urls.push(json.url);
      }
      if (urls.length > 0) {
        setUploadedImages((prev) => [...prev, ...urls]);
      }
    } catch {
      setReviewError("이미지 업로드 중 오류가 발생했습니다.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  }

  async function handleCreateReview(e: React.FormEvent) {
    e.preventDefault();
    setReviewError(null);
    setSubmittingReview(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...reviewForm,
          imageUrls: uploadedImages,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setReviewError(json.error || "후기 등록에 실패했습니다.");
      } else {
        setReviews((prev) => [json.review, ...prev]);
        setWriteOpen(false);
        setReviewForm({
          authorName: "",
          organization: "",
          tag: "개인",
          visitDate: "",
          title: "",
          content: "",
          password: "",
        });
        setUploadedImages([]);
      }
    } catch {
      setReviewError("후기 등록 중 오류가 발생했습니다.");
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handleReviewAmen(id: number) {
    const res = await fetch(`/api/reviews/${id}/amen`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, amenCount: data.amenCount } : r))
      );
      setDetailReview((prev) =>
        prev && prev.id === id ? { ...prev, amenCount: data.amenCount } : prev
      );
    }
  }

  async function handleDeleteReview(id: number) {
    setDeleteError(null);
    const res = await fetch(`/api/reviews/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: deletePassword }),
    });
    const json = await res.json();
    if (!res.ok) {
      setDeleteError(json.error || "삭제에 실패했습니다.");
    } else {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      setDetailReview(null);
      setShowDeleteBox(false);
      setDeletePassword("");
    }
  }

  async function handleCreateGuestbook(e: React.FormEvent) {
    e.preventDefault();
    setGbError(null);
    setGbSubmitting(true);
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: gbName,
          organization: gbOrg,
          message: gbMessage,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setGbError(json.error || "방명록 등록에 실패했습니다.");
      } else {
        setGuestbook((prev) => [json.entry, ...prev]);
        setGbName("");
        setGbOrg("");
        setGbMessage("");
      }
    } catch {
      setGbError("네트워크 오류가 발생했습니다.");
    } finally {
      setGbSubmitting(false);
    }
  }

  async function handleGuestbookAmen(id: number) {
    const res = await fetch(`/api/guestbook/${id}/amen`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setGuestbook((prev) =>
        prev.map((g) => (g.id === id ? { ...g, amenCount: data.amenCount } : g))
      );
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 mb-10">
        <button
          type="button"
          onClick={() => setTab("reviews")}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm sm:text-base font-semibold transition-all ${
            tab === "reviews"
              ? "bg-olive text-white shadow-xs"
              : "bg-white border border-stone-border text-ink-secondary hover:bg-surface"
          }`}
        >
          <BookHeart className="w-4 h-4" />
          은혜 나눔 / 방문 후기
          <span className="text-xs opacity-80">({reviews.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("guestbook")}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm sm:text-base font-semibold transition-all ${
            tab === "guestbook"
              ? "bg-olive text-white shadow-xs"
              : "bg-white border border-stone-border text-ink-secondary hover:bg-surface"
          }`}
        >
          <Feather className="w-4 h-4" />
          짧은 방명록 (한 줄 기도)
          <span className="text-xs opacity-80">({guestbook.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("notices")}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm sm:text-base font-semibold transition-all ${
            tab === "notices"
              ? "bg-olive text-white shadow-xs"
              : "bg-white border border-stone-border text-ink-secondary hover:bg-surface"
          }`}
        >
          <Megaphone className="w-4 h-4" />
          공지사항
          <span className="text-xs opacity-80">({notices.length})</span>
        </button>
      </div>

      {/* TAB 1: REVIEWS */}
      {tab === "reviews" && (
        <div className="space-y-8">
          <div className="bg-white rounded-2xl border border-stone-border p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {["전체", ...REVIEW_TAGS].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    selectedTag === tag
                      ? "bg-olive text-white"
                      : "bg-surface text-ink-secondary hover:bg-stone-border/70"
                  }`}
                >
                  {tag === "전체" ? "전체" : `#${tag}`}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  fetchReviews(selectedTag, searchQuery);
                }}
                className="relative flex-1 sm:w-56"
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="제목·내용·작성자 검색"
                  className="w-full rounded-xl border border-stone-border bg-canvas/50 pl-3.5 pr-9 py-2 text-sm focus:outline-none focus:border-olive focus:bg-white"
                />
                <button
                  type="submit"
                  aria-label="검색"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-olive"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>
              <button
                type="button"
                onClick={() => setWriteOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-olive hover:bg-olive-dark text-white text-sm font-semibold transition-colors shrink-0"
              >
                <PenLine className="w-4 h-4" />
                방문 후기 남기기
              </button>
            </div>
          </div>

          {loadingReviews ? (
            <div className="py-16 text-center text-ink-muted">후기를 불러오는 중입니다...</div>
          ) : reviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-border py-16 text-center space-y-3">
              <p className="text-ink-muted">해당 조건의 방문 후기가 아직 없습니다.</p>
              <button
                type="button"
                onClick={() => setWriteOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-olive text-white text-sm font-medium"
              >
                첫 은혜 나눔 작성하기
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  onClick={() => {
                    setDetailReview(review);
                    setShowDeleteBox(false);
                    setDeleteError(null);
                  }}
                  className="group cursor-pointer bg-white rounded-2xl border border-stone-border overflow-hidden hover:border-olive/50 hover:shadow-md transition-all flex flex-col"
                >
                  {review.imageUrls[0] && (
                    <div className="relative h-48 bg-surface overflow-hidden">
                      <img
                        src={review.imageUrls[0]}
                        alt={review.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {review.imageUrls.length > 1 && (
                        <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/60 text-white text-xs">
                          +{review.imageUrls.length - 1}장
                        </span>
                      )}
                    </div>
                  )}
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-olive-soft text-olive text-xs font-semibold">
                        #{review.tag}
                      </span>
                      <span className="text-xs text-ink-muted">
                        {formatDateShort(review.createdAt)}
                      </span>
                    </div>
                    <h3 className="font-serif-kr font-semibold text-lg text-ink leading-snug group-hover:text-olive transition-colors line-clamp-2">
                      {review.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-ink-secondary line-clamp-3 flex-1 leading-relaxed">
                      {review.content}
                    </p>
                    <div className="mt-5 pt-4 border-t border-stone-border/70 flex items-center justify-between text-xs text-ink-muted">
                      <div className="truncate pr-2">
                        <strong className="text-ink font-medium">{review.authorName}</strong>
                        {review.organization && <span> · {review.organization}</span>}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReviewAmen(review.id);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-burgundy-soft/70 hover:bg-burgundy-soft text-burgundy font-semibold transition-colors shrink-0"
                      >
                        <Heart className="w-3.5 h-3.5" />
                        아멘 {review.amenCount}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SHORT GUESTBOOK */}
      {tab === "guestbook" && (
        <div className="space-y-8">
          <form
            onSubmit={handleCreateGuestbook}
            className="bg-white rounded-2xl border border-stone-border p-6 sm:p-7 shadow-xs space-y-4"
          >
            <div className="space-y-1">
              <h2 className="font-serif-kr text-xl font-semibold text-ink">
                한 줄 기도문 및 순례 다짐 남기기
              </h2>
              <p className="text-sm text-ink-muted">
                병촌 순교지를 품고 드리는 짧은 기도나 신앙의 다짐을 자유롭게 기록해 주세요.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={gbName}
                onChange={(e) => setGbName(e.target.value)}
                placeholder="이름 (예: 김하늘 성도)"
                className="rounded-xl border border-stone-border bg-canvas/50 px-4 py-2.5 text-sm focus:outline-none focus:border-olive focus:bg-white"
              />
              <input
                type="text"
                value={gbOrg}
                onChange={(e) => setGbOrg(e.target.value)}
                placeholder="교회 / 소속 (선택)"
                className="rounded-xl border border-stone-border bg-canvas/50 px-4 py-2.5 text-sm focus:outline-none focus:border-olive focus:bg-white"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                maxLength={150}
                value={gbMessage}
                onChange={(e) => setGbMessage(e.target.value)}
                placeholder="예: 66인 순교자의 믿음을 본받아 흔들리지 않는 예배자로 살겠습니다. (최대 150자)"
                className="flex-1 rounded-xl border border-stone-border bg-canvas/50 px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-olive focus:bg-white"
              />
              <button
                type="submit"
                disabled={gbSubmitting}
                className="px-6 py-3 rounded-xl bg-olive hover:bg-olive-dark text-white text-sm font-semibold transition-colors shrink-0 disabled:opacity-60"
              >
                {gbSubmitting ? "등록 중..." : "기도문 남기기"}
              </button>
            </div>

            {gbError && (
              <p className="text-xs text-burgundy flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                {gbError}
              </p>
            )}
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {guestbook.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-surface/65 border border-stone-border p-5 flex flex-col justify-between space-y-4"
              >
                <p className="font-serif-kr text-base text-ink leading-relaxed">
                  &ldquo;{item.message}&rdquo;
                </p>
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-stone-border/70 text-xs text-ink-muted">
                  <div className="truncate">
                    <strong className="text-ink-secondary">{item.authorName}</strong>
                    {item.organization && <span> · {item.organization}</span>}
                    <span className="ml-1.5 opacity-75">
                      {formatDateShort(item.createdAt)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleGuestbookAmen(item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-stone-border hover:border-burgundy/40 text-burgundy font-medium shrink-0"
                  >
                    <Heart className="w-3 h-3" />
                    아멘 {item.amenCount}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: NOTICES */}
      {tab === "notices" && (
        <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-stone-border divide-y divide-stone-border overflow-hidden shadow-xs">
          {notices.map((notice) => {
            const isOpen = openNoticeId === notice.id;
            return (
              <div key={notice.id}>
                <button
                  type="button"
                  onClick={() => setOpenNoticeId(isOpen ? null : notice.id)}
                  className="w-full px-6 py-5 text-left flex items-start sm:items-center justify-between gap-4 hover:bg-canvas/60 transition-colors"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {notice.isPinned && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-burgundy text-white text-[11px] font-semibold">
                          <Pin className="w-3 h-3" />
                          필독
                        </span>
                      )}
                      <span className="px-2.5 py-0.5 rounded-md bg-surface text-xs font-medium text-ink-secondary">
                        {notice.category}
                      </span>
                      <span className="text-xs text-ink-muted">
                        {formatDateShort(notice.createdAt)}
                      </span>
                    </div>
                    <h3 className="font-serif-kr font-semibold text-base sm:text-lg text-ink">
                      {notice.title}
                    </h3>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-ink-muted shrink-0 mt-1 sm:mt-0 transition-transform ${
                      isOpen ? "rotate-180 text-olive" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 pt-2 bg-canvas/50 text-sm sm:text-[15px] text-ink-secondary whitespace-pre-line leading-relaxed">
                    {notice.content}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* REVIEW DETAIL MODAL */}
      {detailReview && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDetailReview(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-border p-6 sm:p-8 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-olive-soft text-olive text-xs font-semibold">
                    #{detailReview.tag}
                  </span>
                  <span className="text-xs text-ink-muted">
                    작성일 {formatDateShort(detailReview.createdAt)}
                  </span>
                  {detailReview.visitDate && (
                    <span className="text-xs text-ink-muted">
                      · 방문일 {detailReview.visitDate}
                    </span>
                  )}
                </div>
                <h2 className="font-serif-kr text-2xl font-semibold text-ink">
                  {detailReview.title}
                </h2>
                <p className="text-sm text-ink-muted">
                  {detailReview.authorName}
                  {detailReview.organization && ` · ${detailReview.organization}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailReview(null)}
                className="w-9 h-9 rounded-full bg-surface text-ink flex items-center justify-center hover:bg-stone-border"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {detailReview.imageUrls.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {detailReview.imageUrls.map((url, idx) => (
                  <img
                    key={url + idx}
                    src={url}
                    alt={`${detailReview.title} 사진 ${idx + 1}`}
                    className={`w-full rounded-2xl object-cover border border-stone-border ${
                      detailReview.imageUrls.length === 1 ? "sm:col-span-2 max-h-80" : "h-48"
                    }`}
                  />
                ))}
              </div>
            )}

            <p className="text-[15px] text-ink-secondary whitespace-pre-line leading-relaxed">
              {detailReview.content}
            </p>

            <div className="pt-4 border-t border-stone-border flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleReviewAmen(detailReview.id)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-burgundy-soft text-burgundy font-semibold text-sm hover:bg-burgundy hover:text-white transition-colors"
              >
                <Heart className="w-4 h-4" />
                아멘으로 공감하기 ({detailReview.amenCount})
              </button>

              <button
                type="button"
                onClick={() => setShowDeleteBox((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-burgundy"
              >
                <Trash2 className="w-3.5 h-3.5" />
                삭제하기
              </button>
            </div>

            {showDeleteBox && (
              <div className="rounded-xl bg-surface p-4 space-y-2.5">
                <p className="text-xs text-ink-secondary">
                  후기 작성 시 입력하신 비밀번호를 입력하시면 삭제됩니다.
                </p>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    placeholder="비밀번호 입력"
                    className="flex-1 rounded-lg border border-stone-border bg-white px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => handleDeleteReview(detailReview.id)}
                    className="px-4 py-2 rounded-lg bg-burgundy text-white text-sm font-medium"
                  >
                    삭제 확인
                  </button>
                </div>
                {deleteError && <p className="text-xs text-burgundy">{deleteError}</p>}
              </div>
            )}
          </div>
        </div>
      )}

      {/* WRITE REVIEW MODAL */}
      {writeOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setWriteOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-border p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-stone-border mb-5">
              <div>
                <h2 className="font-serif-kr text-2xl font-semibold text-ink">
                  순례 방문 후기 작성
                </h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  사진과 함께 병촌에서 받은 은혜를 나누어 주세요.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setWriteOpen(false)}
                className="w-9 h-9 rounded-full bg-surface flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateReview} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    작성자 이름 *
                  </label>
                  <input
                    type="text"
                    required
                    value={reviewForm.authorName}
                    onChange={(e) =>
                      setReviewForm((f) => ({ ...f, authorName: e.target.value }))
                    }
                    placeholder="예: 김은혜 집사"
                    className="w-full rounded-xl border border-stone-border bg-canvas/50 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    소속 교회 / 단체 (선택)
                  </label>
                  <input
                    type="text"
                    value={reviewForm.organization}
                    onChange={(e) =>
                      setReviewForm((f) => ({ ...f, organization: e.target.value }))
                    }
                    placeholder="예: 대전 중앙교회 청년부"
                    className="w-full rounded-xl border border-stone-border bg-canvas/50 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    방문 유형 태그 *
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {REVIEW_TAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setReviewForm((f) => ({ ...f, tag }))}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                          reviewForm.tag === tag
                            ? "bg-olive text-white"
                            : "bg-surface text-ink-secondary"
                        }`}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    방문 일자 (선택)
                  </label>
                  <input
                    type="date"
                    value={reviewForm.visitDate}
                    onChange={(e) =>
                      setReviewForm((f) => ({ ...f, visitDate: e.target.value }))
                    }
                    className="w-full rounded-xl border border-stone-border bg-canvas/50 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">제목 *</label>
                <input
                  type="text"
                  required
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="순례를 통해 받은 은혜의 제목을 적어주세요"
                  className="w-full rounded-xl border border-stone-border bg-canvas/50 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  은혜 나눔 내용 *
                </label>
                <textarea
                  rows={5}
                  required
                  value={reviewForm.content}
                  onChange={(e) =>
                    setReviewForm((f) => ({ ...f, content: e.target.value }))
                  }
                  placeholder="순교기념관과 순례길을 걸으며 느꼈던 은혜와 다짐을 나누어 주세요."
                  className="w-full rounded-xl border border-stone-border bg-canvas/50 px-3.5 py-2.5 text-sm"
                />
              </div>

              {/* Photo upload */}
              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  사진 첨부 (최대 3장 · JPG/PNG/WebP, 5MB 이하)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  {uploadedImages.map((url) => (
                    <div
                      key={url}
                      className="relative w-20 h-20 rounded-xl overflow-hidden border border-stone-border"
                    >
                      <img src={url} alt="첨부 미리보기" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setUploadedImages((prev) => prev.filter((u) => u !== url))
                        }
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/65 text-white flex items-center justify-center"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {uploadedImages.length < 3 && (
                    <label className="w-20 h-20 rounded-xl border-2 border-dashed border-stone-border bg-canvas hover:border-olive flex flex-col items-center justify-center text-xs text-ink-muted cursor-pointer">
                      <ImagePlus className="w-5 h-5 text-bronze mb-1" />
                      <span>{uploadingImage ? "업로드..." : "사진 추가"}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        className="hidden"
                        disabled={uploadingImage}
                        onChange={handleImageUpload}
                      />
                    </label>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  삭제 확인용 비밀번호 (4자 이상) *
                </label>
                <input
                  type="password"
                  required
                  minLength={4}
                  value={reviewForm.password}
                  onChange={(e) =>
                    setReviewForm((f) => ({ ...f, password: e.target.value }))
                  }
                  placeholder="추후 본인 삭제 시 필요"
                  className="w-full sm:w-64 rounded-xl border border-stone-border bg-canvas/50 px-3.5 py-2.5 text-sm"
                />
              </div>

              {reviewError && (
                <div className="rounded-xl bg-burgundy-soft p-3 text-xs text-burgundy flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{reviewError}</span>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setWriteOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-stone-border text-sm text-ink-secondary"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={submittingReview || uploadingImage}
                  className="px-6 py-2.5 rounded-xl bg-olive hover:bg-olive-dark text-white text-sm font-semibold disabled:opacity-60"
                >
                  {submittingReview ? "등록 중..." : "은혜 나눔 등록하기"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
