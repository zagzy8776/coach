import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/admin/alerts — Fetch unread bot alerts for admin dashboard
 *
 * Shows stock changes, price drifts, image issues, market price violations.
 * This is the admin's window into what Warden (Bot 7) is doing.
 */
export async function GET(request: NextRequest) {
  try {
    // TODO: Add auth check (verify admin status)
    // For now, check if there's a simple auth mechanism in the app

    const unreadAlerts = await prisma.botAlert.findMany({
      where: { readByAdmin: false },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    const alertsByType = await prisma.botAlert.groupBy({
      by: ["type"],
      where: { readByAdmin: false },
      _count: true,
    });

    return NextResponse.json({
      alerts: unreadAlerts,
      summary: alertsByType,
      unreadCount: unreadAlerts.length,
    });
  } catch (error) {
    console.error("[/api/admin/alerts GET]", error);
    return NextResponse.json({ error: "Failed to fetch alerts" }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/alerts — Mark alerts as read
 *
 * Body: { alertIds: string[] }
 */
export async function PATCH(request: NextRequest) {
  try {
    const body = (await request.json()) as { alertIds: string[] };
    const { alertIds } = body;

    if (!alertIds || !Array.isArray(alertIds)) {
      return NextResponse.json(
        { error: "alertIds must be an array" },
        { status: 400 },
      );
    }

    const updated = await prisma.botAlert.updateMany({
      where: { id: { in: alertIds } },
      data: { readByAdmin: true },
    });

    return NextResponse.json({
      updated: updated.count,
      message: `Marked ${updated.count} alerts as read`,
    });
  } catch (error) {
    console.error("[/api/admin/alerts PATCH]", error);
    return NextResponse.json(
      { error: "Failed to update alerts" },
      { status: 500 },
    );
  }
}
