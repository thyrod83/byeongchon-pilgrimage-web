import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createReviewSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

function serializeReview(r: {
  id: number;
  authorName: string;
  organization: string | null;
  tag: string;
  visitDate: string | null;
  title: string;
  content: string;
  imageUrls: string;
  amenCount: number;
  isFeatured: boolean;
  createdAt: Date;
}) {
  let images: string[] = [];
  try {
    const parsed = JSON.parse(r.imageUrls);
    if (Array.isArray(parsed)) images = parsed;
  } catch {
    images = [];
  }
  return {
    id: r.id,
    authorName: r.authorName,
    organization: r.organization,
    tag: r.tag,
    visitDate: r.visitDate,
    title: r.title,
    content: r.content,
    imageUrls: images,
    amenCount: r.amenCount,
    isFeatured: r.isFeatured,
    createdAt: r.createdAt.toISOString(),
  };
}

export async function GET(request: NextRequest) {
  try {
    const tag = request.nextUrl.searchParams.get("tag")?.trim();
    const q = request.nextUrl.searchParams.get("q")?.trim();
    const featured = request.nextUrl.searchParams.get("featured");
    const limitParam = request.nextUrl.searchParams.get("limit");

    const where: Record<string, unknown> = {};
    if (tag && tag !== "전체") {
      where.tag = tag;
    }
    if (featured === "true") {
      where.isFeatured = true;
    }
    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { content: { contains: q, mode: "insensitive" } },
        { authorName: { contains: q, mode: "insensitive" } },
        { organization: { contains: q, mode: "insensitive" } },
      ];
    }

    const reviews = await prisma.review.findMany({
      where,
      orderBy: [{ createdAt: "desc" }],
      take: limitParam ? Math.min(50, Math.max(1, Number(limitParam) || 20)) : 50,
    });

    return NextResponse.json({
      reviews: reviews.map(serializeReview),
    });
  } catch (error) {
    console.error("GET /api/reviews error:", error);
    return NextResponse.json(
      { error: "방문 후기를 불러오지 못했습니다." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createReviewSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "입력값을 확인해 주세요." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const created = await prisma.review.create({
      data: {
        authorName: data.authorName,
        organization: data.organization || null,
        tag: data.tag,
        visitDate: data.visitDate || null,
        title: data.title,
        content: data.content,
        imageUrls: JSON.stringify(data.imageUrls),
        passwordHash: hashPassword(data.password),
      },
    });

    return NextResponse.json({ review: serializeReview(created) }, { status: 201 });
  } catch (error) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json(
      { error: "후기 등록 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
