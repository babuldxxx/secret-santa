import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb, withTransaction } from "@/lib/db";
import { generateSecretToken, generateShortId } from "@/lib/draw";

export async function POST() {
  try {
    const user = await getCurrentUser();
    const db = getDb();
    const roomId = generateShortId("demo");
    const organizerToken = generateSecretToken();
    const now = new Date().toISOString();

    const demoPeople = [
      {
        name: user?.displayName || "Артём",
        role: "Дизайн",
        wishlist:
          "Хороший зерновой кофе, стильная настольная лампа или скетчбук",
        anti: "Кружки и носки",
      },
      {
        name: "Лера",
        role: "Маркетинг",
        wishlist:
          "Ароматическая свеча с запахом хвои, книга или сертификат в книжный",
        anti: "Сладкое",
      },
      {
        name: "Макс",
        role: "Разработка",
        wishlist:
          "Термокружка, настольная игра для компании или коврик на стол",
        anti: "Сувениры-пылесборники",
      },
      {
        name: "Дима",
        role: "Поддержка",
        wishlist: "Тёплый плед, набор острых соусов или пауэрбанк",
        anti: "Алкоголь",
      },
      {
        name: "Оля",
        role: "Управление проектами",
        wishlist: "Красивый планер на новый год, зелёный чай улун",
        anti: "Мягкие игрушки",
      },
    ];

    let firstToken = "";

    withTransaction(db, () => {
      db.prepare(
        `INSERT INTO rooms (id, title, budget, exchange_date, organizer_token, owner_user_id, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'open', ?)`
      ).run(
        roomId,
        "Новогодний обмен подарками",
        "2000 ₽",
        "2026-12-25",
        organizerToken,
        user?.id ?? null,
        now
      );

      const stmt = db.prepare(
        `INSERT INTO participants (id, room_id, user_id, name, role_or_team, wishlist, anti_wishlist, secret_token, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );

      demoPeople.forEach((p, idx) => {
        const token = generateSecretToken();
        if (idx === 0) firstToken = token;
        stmt.run(
          generateShortId("p"),
          roomId,
          idx === 0 ? (user?.id ?? null) : null,
          p.name,
          "",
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
