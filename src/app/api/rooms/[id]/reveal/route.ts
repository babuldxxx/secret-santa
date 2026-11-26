import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const token = String(body.token ?? "").trim();

    if (!token) {
      return NextResponse.json({ error: "Требуется токен" }, { status: 401 });
    }

    const db = getDb();
    db.prepare(
      `UPDATE participants SET has_revealed = 1 WHERE room_id = ? AND secret_token = ?`
    ).run(id, token);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /api/rooms/[id]/reveal error:", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
