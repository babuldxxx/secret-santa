import { NextResponse } from "next/server";
import { getDb, withTransaction } from "@/lib/db";
import { generateSecretToken, generateShortId } from "@/lib/draw";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const title = String(body.title ?? "").trim();
    const budget = String(body.budget ?? "1500 ₽").trim() || "1500 ₽";
    const exchangeDate = String(body.exchangeDate ?? "").trim() || "2026-12-25";
    const organizerName = String(body.organizerName ?? "").trim();
    const organizerRole = String(body.organizerRole ?? "").trim();
    const organizerWishlist = String(body.organizerWishlist ?? "").trim();
    const organizerAntiWishlist = String(body.organizerAntiWishlist ?? "").trim();

    if (!title) {
      return NextResponse.json(
        { error: "Укажите название комнаты" },
        { status: 400 }
      );
    }

    const db = getDb();
    const roomId = generateShortId("weblab");
    const organizerToken = generateSecretToken();
    const now = new Date().toISOString();

    let participantToken: string | null = null;

    withTransaction(db, () => {
      db.prepare(
        `INSERT INTO rooms (id, title, budget, exchange_date, organizer_token, status, created_at)
         VALUES (?, ?, ?, ?, ?, 'open', ?)`
      ).run(roomId, title, budget, exchangeDate, organizerToken, now);

      if (organizerName) {
        participantToken = generateSecretToken();
        db.prepare(
          `INSERT INTO participants (id, room_id, name, role_or_team, wishlist, anti_wishlist, secret_token, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          generateShortId("p"),
          roomId,
          organizerName,
          organizerRole,
          organizerWishlist,
          organizerAntiWishlist,
          participantToken,
          now
        );
      }
    });

    return NextResponse.json(
      {
        roomId,
        organizerToken,
        participantToken,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/rooms error:", error);
    return NextResponse.json(
      { error: "Не удалось создать комнату" },
      { status: 500 }
    );
  }
}
