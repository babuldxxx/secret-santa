import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { generateSecretToken, generateShortId } from "@/lib/draw";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const roleOrTeam = String(body.roleOrTeam ?? "").trim();
    const wishlist = String(body.wishlist ?? "").trim();
    const antiWishlist = String(body.antiWishlist ?? "").trim();

    if (!name) {
      return NextResponse.json(
        { error: "Введите ваше имя" },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    const db = getDb();
    const room = db
      .prepare(`SELECT id, status FROM rooms WHERE id = ?`)
      .get(id) as unknown as { id: string; status: string } | undefined;

    if (!room) {
      return NextResponse.json(
        { error: "Комната не найдена" },
        { status: 404 }
      );
    }

    if (room.status !== "open") {
      return NextResponse.json(
        { error: "Жеребьёвка уже проведена, вход закрыт" },
        { status: 409 }
      );
    }

    if (user) {
      const already = db
        .prepare(
          `SELECT id, secret_token FROM participants WHERE room_id = ? AND user_id = ?`
        )
        .get(id, user.id) as unknown as
        | { id: string; secret_token: string }
        | undefined;
      if (already) {
        return NextResponse.json({
          participantId: already.id,
          secretToken: already.secret_token,
        });
      }
    }

    const participantId = generateShortId("p");
    const secretToken = generateSecretToken();
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO participants (id, room_id, user_id, name, role_or_team, wishlist, anti_wishlist, secret_token, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      participantId,
      id,
      user?.id ?? null,
      name,
      roleOrTeam,
      wishlist,
      antiWishlist,
      secretToken,
      now
    );

    return NextResponse.json(
      { participantId, secretToken },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/rooms/[id]/join error:", error);
    return NextResponse.json(
      { error: "Не удалось присоединиться к комнате" },
      { status: 500 }
    );
  }
}
