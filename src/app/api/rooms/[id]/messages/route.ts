import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { generateShortId } from "@/lib/draw";

interface ParticipantLookup {
  id: string;
  assigned_to_id: string | null;
}

interface MessageRow {
  id: string;
  sender_role: "santa" | "recipient";
  text: string;
  created_at: string;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const url = new URL(request.url);
    const token = url.searchParams.get("token") ?? "";
    const box = url.searchParams.get("box") ?? "to-recipient";

    const db = getDb();
    const me = db
      .prepare(
        `SELECT id, assigned_to_id FROM participants WHERE room_id = ? AND secret_token = ?`
      )
      .get(id, token) as unknown as ParticipantLookup | undefined;

    if (!me) {
      return NextResponse.json({ error: "Нет доступа" }, { status: 401 });
    }

    let rows: MessageRow[] = [];
    if (box === "to-recipient" && me.assigned_to_id) {
      rows = db
        .prepare(
          `SELECT id, sender_role, text, created_at FROM messages
           WHERE room_id = ? AND pair_santa_id = ? AND pair_recipient_id = ?
           ORDER BY created_at ASC`
        )
        .all(id, me.id, me.assigned_to_id) as unknown as MessageRow[];
    } else if (box === "from-santa") {
      rows = db
        .prepare(
          `SELECT id, sender_role, text, created_at FROM messages
           WHERE room_id = ? AND pair_recipient_id = ?
           ORDER BY created_at ASC`
        )
        .all(id, me.id) as unknown as MessageRow[];
    }

    return NextResponse.json({
      messages: rows.map((m) => ({
        id: m.id,
        senderRole: m.sender_role,
        text: m.text,
        createdAt: m.created_at,
      })),
    });
  } catch (error) {
    console.error("GET /api/rooms/[id]/messages error:", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const token = String(body.token ?? "").trim();
    const box = String(body.box ?? "to-recipient");
    const text = String(body.text ?? "").trim();

    if (!text) {
      return NextResponse.json({ error: "Пустое сообщение" }, { status: 400 });
    }

    const db = getDb();
    const me = db
      .prepare(
        `SELECT id, assigned_to_id FROM participants WHERE room_id = ? AND secret_token = ?`
      )
      .get(id, token) as unknown as ParticipantLookup | undefined;

    if (!me) {
      return NextResponse.json({ error: "Нет доступа" }, { status: 401 });
    }

    const now = new Date().toISOString();
    const msgId = generateShortId("msg");

    if (box === "to-recipient") {
      if (!me.assigned_to_id) {
        return NextResponse.json(
          { error: "Жеребьёвка ещё не проведена" },
          { status: 400 }
        );
      }
      db.prepare(
        `INSERT INTO messages (id, room_id, pair_santa_id, pair_recipient_id, sender_role, text, created_at)
         VALUES (?, ?, ?, ?, 'santa', ?, ?)`
      ).run(msgId, id, me.id, me.assigned_to_id, text, now);
    } else if (box === "from-santa") {
      const mySanta = db
        .prepare(
          `SELECT id FROM participants WHERE room_id = ? AND assigned_to_id = ?`
        )
        .get(id, me.id) as unknown as { id: string } | undefined;

      if (!mySanta) {
        return NextResponse.json(
          { error: "Санта ещё не назначен" },
          { status: 400 }
        );
      }
      db.prepare(
        `INSERT INTO messages (id, room_id, pair_santa_id, pair_recipient_id, sender_role, text, created_at)
         VALUES (?, ?, ?, ?, 'recipient', ?, ?)`
      ).run(msgId, id, mySanta.id, me.id, text, now);
    } else {
      return NextResponse.json({ error: "Неверный канал" }, { status: 400 });
    }

    return NextResponse.json({ ok: true, id: msgId }, { status: 201 });
  } catch (error) {
    console.error("POST /api/rooms/[id]/messages error:", error);
    return NextResponse.json({ error: "Ошибка отправки" }, { status: 500 });
  }
}
