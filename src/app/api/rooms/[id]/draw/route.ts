import { NextResponse } from "next/server";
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

    const db = getDb();
    const room = db
      .prepare(`SELECT id, organizer_token, status FROM rooms WHERE id = ?`)
      .get(id) as unknown as
      | { id: string; organizer_token: string; status: string }
      | undefined;

    if (!room) {
      return NextResponse.json(
        { error: "Комната не найдена" },
        { status: 404 }
      );
    }

    if (!organizerToken || organizerToken !== room.organizer_token) {
      return NextResponse.json(
        { error: "Недостаточно прав (нужен ключ организатора)" },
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
