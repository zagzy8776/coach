import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/admin/reviews — Fetch pending/all reviews for admin dashboard
 *
 * Query: ?status=PENDING|APPROVED|REJECTED (default: PENDING)
 */
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const status = url.searchParams.get("status") || "PENDING";

    const reviews = await prisma.review.findMany({
      where: { status },
      include: { product: { select: { id: true, name: true, slug: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({
      reviews,
      count: reviews.length,
      status,
    });
  } catch (error) {
    console.error("[/api/admin/reviews GET]", error);
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 },
    );
  }
}

/**
 * PATCH /api/admin/reviews/:id — Approve or reject a review
 *
 * Body: { action: "approve" | "reject" }
 */
export async function PATCH(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      reviewId: string;
      action: "approve" | "reject";
    };
    const { reviewId, action } = body;

    if (!reviewId || !["approve", "reject"].includes(action)) {
      return NextResponse.json(
        { error: "Invalid reviewId or action" },
        { status: 400 },
      );
    }

    const newStatus = action === "approve" ? "APPROVED" : "REJECTED";
    const publishedAt = action === "approve" ? new Date() : undefined;

    const updated = await prisma.review.update({
      where: { id: reviewId },
      data: {
        status: newStatus,
        publishedAt,
      },
    });

    // If approved, the rating aggregates will be recalculated by Amplifier next run
    // But we could do it here too for immediate effect

    return NextResponse.json({
      success: true,
      reviewId: updated.id,
      status: updated.status,
      message: `Review ${action}d`,
    });
  } catch (error) {
    console.error("[/api/admin/reviews PATCH]", error);
    return NextResponse.json(
      { error: "Failed to update review" },
      { status: 500 },
    );
  }
}
