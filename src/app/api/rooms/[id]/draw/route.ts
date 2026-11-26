import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb, withTransaction } from "@/lib/db";
import { generatePairs } from "@/lib/draw";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const organizerToken = String(body.organizerToken ?? "").trim();

    const user = await getCurrentUser();
    const db = getDb();
    const room = db
      .prepare(
        `SELECT id, organizer_token, owner_user_id, status FROM rooms WHERE id = ?`
      )
      .get(id) as unknown as
      | {
          id: string;
          organizer_token: string;
          owner_user_id: string | null;
          status: string;
        }
      | undefined;

    if (!room) {
      return NextResponse.json(
        { error: "Комната не найдена" },
        { status: 404 }
      );
    }

    const isOrg =
      (organizerToken && organizerToken === room.organizer_token) ||
      (user && room.owner_user_id === user.id);

    if (!isOrg) {
      return NextResponse.json(
        { error: "Недостаточно прав организатора" },
        { status: 403 }
      );
    }

    if (room.status === "drawn") {
      return NextResponse.json(
        { error: "Жеребьёвка уже была проведена" },
        { status: 409 }
      );
    }

    const participants = db
      .prepare(`SELECT id FROM participants WHERE room_id = ?`)
      .all(id) as unknown as { id: string }[];

    if (participants.length < 2) {
      return NextResponse.json(
        { error: "Для жеребьёвки нужно минимум 2 участника" },
        { status: 400 }
      );
    }

    const pairs = generatePairs(participants.map((p) => p.id));

    withTransaction(db, () => {
      const updateStmt = db.prepare(
        `UPDATE participants SET assigned_to_id = ? WHERE id = ?`
      );
      for (const [giverId, receiverId] of pairs.entries()) {
        updateStmt.run(receiverId, giverId);
      }
      db.prepare(`UPDATE rooms SET status = 'drawn' WHERE id = ?`).run(id);
    });

    return NextResponse.json({ ok: true, count: participants.length });
  } catch (error) {
    console.error("POST /api/rooms/[id]/draw error:", error);
    return NextResponse.json(
      { error: "Ошибка при проведении жеребьёвки" },
      { status: 500 }
    );
  }
}
