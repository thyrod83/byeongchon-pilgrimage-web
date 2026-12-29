import type { Metadata } from "next";
import { Suspense } from "react";
import { CommunityClient } from "@/components/community/CommunityClient";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "은혜 나눔 · 방문 후기",
  description: "병촌성결교회 순교지 방문 후기, 한 줄 기도 방명록, 기념관 공지사항",
};

export const dynamic = "force-dynamic";

export default async function CommunityPage() {
  const [reviewsRaw, guestbookRaw, noticesRaw] = await Promise.all([
    prisma.review.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.guestbook.findMany({ orderBy: { createdAt: "desc" }, take: 60 }),
    prisma.notice.findMany({
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  const initialReviews = reviewsRaw.map((r) => {
    let imageUrls: string[] = [];
    try {
      const parsed = JSON.parse(r.imageUrls);
      if (Array.isArray(parsed)) imageUrls = parsed;
    } catch {
      imageUrls = [];
    }
    return {
      id: r.id,
      authorName: r.authorName,
      organization: r.organization,
      tag: r.tag,
      visitDate: r.visitDate,
      title: r.title,
      content: r.content,
      imageUrls,
      amenCount: r.amenCount,
      isFeatured: r.isFeatured,
      createdAt: r.createdAt.toISOString(),
    };
  });

  const initialGuestbook = guestbookRaw.map((g) => ({
    ...g,
    createdAt: g.createdAt.toISOString(),
  }));

  const initialNotices = noticesRaw.map((n) => ({
    ...n,
    createdAt: n.createdAt.toISOString(),
  }));

  return (
    <div>
      <section className="bg-surface border-b border-stone-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-bronze mb-3">
            05 · COMMUNITY
          </p>
          <h1 className="font-serif-kr text-3xl sm:text-4xl font-semibold text-ink">
            은혜 나눔 · 순례 후기 게시판
          </h1>
          <p className="mt-3 text-base sm:text-lg text-ink-secondary max-w-2xl leading-relaxed">
            병촌의 순교 현장을 다녀가신 성도님들의 소중한 은혜 나눔과 한 줄 기도문, 그리고 기념관의 주요 공지사항을 확인하실 수 있습니다.
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="max-w-6xl mx-auto px-4 py-16 text-center text-ink-muted">
            게시판을 불러오는 중입니다...
          </div>
        }
      >
        <CommunityClient
          initialReviews={initialReviews}
          initialGuestbook={initialGuestbook}
          initialNotices={initialNotices}
        />
      </Suspense>
    </div>
  );
}
