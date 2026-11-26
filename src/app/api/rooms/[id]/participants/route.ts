import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const participantId = String(body.participantId ?? "").trim();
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
      return NextResponse.json({ error: "Комната не найдена" }, { status: 404 });
    }

    const isOrg =
      (organizerToken && organizerToken === room.organizer_token) ||
      (user && room.owner_user_id === user.id);

    if (!isOrg) {
      return NextResponse.json({ error: "Недостаточно прав" }, { status: 403 });
    }

    if (room.status !== "open") {
      return NextResponse.json(
        { error: "Нельзя удалить участника после жеребьёвки" },
        { status: 409 }
      );
    }

    db.prepare(`DELETE FROM participants WHERE id = ? AND room_id = ?`).run(
      participantId,
      id
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/rooms/[id]/participants error:", error);
    return NextResponse.json({ error: "Ошибка удаления" }, { status: 500 });
  }
}
