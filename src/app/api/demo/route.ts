import { NextResponse } from "next/server";
import { getDb, withTransaction } from "@/lib/db";
import { generateSecretToken, generateShortId } from "@/lib/draw";

export async function POST() {
  try {
    const db = getDb();
    const roomId = generateShortId("demo");
    const organizerToken = generateSecretToken();
    const now = new Date().toISOString();

    const demoPeople = [
      {
        name: "Артём",
        role: "Frontend / React",
        wishlist: "Механическая клавиатура (свитчи tactile), хороший фильтр-кофе или стильный коврик на стол",
        anti: "Кружки и носки",
      },
      {
        name: "Лера",
        role: "UI/UX Дизайн",
        wishlist: "Скетчбук с плотной бумагой, ароматическая свеча с запахом хвои или книга про типографику",
        anti: "Сладкое",
      },
      {
        name: "Макс",
        role: "Backend / Node.js",
        wishlist: "Термокружка для офиса, настольная игра для компании или подарочный сертификат в Steam",
        anti: "Сувениры-пылесборники",
      },
      {
        name: "Дима",
        role: "DevOps",
        wishlist: "Тёплый плед, набор острого соуса или пауэрбанк",
        anti: "Алкоголь",
      },
      {
        name: "Оля",
        role: "PM / Web-лаборатория",
        wishlist: "Красивый планер на 2027, зелёный чай улун или сертификат в книжный",
        anti: "Мягкие игрушки",
      },
    ];

    let firstToken = "";

    withTransaction(db, () => {
      db.prepare(
        `INSERT INTO rooms (id, title, budget, exchange_date, organizer_token, status, created_at)
         VALUES (?, ?, ?, ?, ?, 'open', ?)`
      ).run(
        roomId,
        "Web-лаборатория: Новый год 2027",
        "2000 ₽",
        "2026-12-25",
        organizerToken,
        now
      );

      const stmt = db.prepare(
        `INSERT INTO participants (id, room_id, name, role_or_team, wishlist, anti_wishlist, secret_token, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      );

      demoPeople.forEach((p, idx) => {
        const token = generateSecretToken();
        if (idx === 0) firstToken = token;
        stmt.run(
          generateShortId("p"),
          roomId,
          p.name,
          p.role,
          p.wishlist,
          p.anti,
          token,
          now
        );
      });
    });

    return NextResponse.json(
      { roomId, organizerToken, participantToken: firstToken },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/demo error:", error);
    return NextResponse.json(
      { error: "Не удалось создать демо-комнату" },
      { status: 500 }
    );
  }
}
