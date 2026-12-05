import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/reviews — Submit a product review
 * Expects: { orderId, productId, rating, title?, body }
 *
 * This endpoint is called by customers via email link (Amplifier sends email).
 * Reviews go PENDING, admin approves them in dashboard.
 */
export async function POST(request: NextRequest) {
  try {
    const data = (await request.json()) as {
      orderId?: string;
      productId: string;
      rating: number;
      title?: string;
      body: string;
      author?: string;
      email?: string;
    };

    const { orderId, productId, rating, title, body, author, email } = data;

    if (!productId || !rating || !body) {
      return NextResponse.json(
        { error: "Missing required fields: productId, rating, body" },
        { status: 400 },
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating must be 1-5" },
        { status: 400 },
      );
    }

    // Find existing pending review if orderId provided (update it)
    let review = null;
    if (orderId) {
      review = await prisma.review.findFirst({
        where: { orderId, productId, status: "PENDING" },
      });
    }

    if (review) {
      // Update existing pending review
      const updated = await prisma.review.update({
        where: { id: review.id },
        data: {
          rating,
          title: title || undefined,
          body,
          author: author || review.author,
          email: email || review.email,
          status: "PENDING", // Stay pending until admin approves
        },
      });
      return NextResponse.json({
        success: true,
        reviewId: updated.id,
        message: "Review submitted for moderation",
      });
    } else {
      // Create new review
      const created = await prisma.review.create({
        data: {
          productId,
          orderId: orderId || undefined,
          rating,
          title: title || undefined,
          body,
          author: author || "Anonymous",
          email: email || undefined,
          status: "PENDING",
        },
      });
      return NextResponse.json({
        success: true,
        reviewId: created.id,
        message: "Review submitted for moderation",
      });
    }
  } catch (error) {
    console.error("[/api/reviews POST]", error);
    return NextResponse.json(
      { error: "Failed to submit review" },
      { status: 500 },
    );
  }
}

/**
 * GET /api/reviews — Fetch approved reviews
 * Query params: ?productId=X (optional, filter by product)
 *
 * Returns approved reviews for public display (JSON-LD, PDP, etc.)
 */
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const productId = url.searchParams.get("productId");

    const where = productId
      ? { productId, status: "APPROVED", publishedAt: { not: null } }
      : { status: "APPROVED", publishedAt: { not: null } };

    const reviews = await prisma.review.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      take: 50,
    });

    return NextResponse.json({
      reviews,
      count: reviews.length,
    });
  } catch (error) {
    console.error("[/api/reviews GET]", error);
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 },
    );
  }
}
