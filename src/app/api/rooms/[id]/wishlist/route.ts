import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const token = String(body.token ?? "").trim();
    const wishlist = String(body.wishlist ?? "").trim();
    const antiWishlist = String(body.antiWishlist ?? "").trim();
    const roleOrTeam = String(body.roleOrTeam ?? "").trim();

    if (!token) {
      return NextResponse.json(
        { error: "Требуется токен участника" },
        { status: 401 }
      );
    }

    const db = getDb();
    const result = db
      .prepare(
        `UPDATE participants
         SET wishlist = ?, anti_wishlist = ?, role_or_team = ?
         WHERE room_id = ? AND secret_token = ?`
      )
      .run(wishlist, antiWishlist, roleOrTeam, id, token);

    if (result.changes === 0) {
      return NextResponse.json(
        { error: "Участник не найден" },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("PATCH /api/rooms/[id]/wishlist error:", error);
    return NextResponse.json(
      { error: "Не удалось обновить вишлист" },
      { status: 500 }
    );
  }
}
