import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { createSession, hashPassword, SESSION_COOKIE_NAME } from "@/lib/auth";
import { generateShortId } from "@/lib/draw";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const username = String(body.username ?? "").trim().toLowerCase();
    const displayName = String(body.displayName ?? "").trim();
    const password = String(body.password ?? "");

    if (username.length < 3) {
      return NextResponse.json(
        { error: "Логин должен быть не короче 3 символов" },
        { status: 400 }
      );
    }
    if (!displayName) {
      return NextResponse.json(
        { error: "Укажите ваше имя" },
        { status: 400 }
      );
    }
    if (password.length < 4) {
      return NextResponse.json(
        { error: "Пароль должен быть не короче 4 символов" },
        { status: 400 }
      );
    }

    const db = getDb();
    const existing = db
      .prepare(`SELECT id FROM users WHERE username = ?`)
      .get(username);

    if (existing) {
      return NextResponse.json(
        { error: "Пользователь с таким логином уже существует" },
        { status: 409 }
      );
    }

    const userId = generateShortId("u");
    const passwordHash = hashPassword(password);
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO users (id, username, display_name, password_hash, created_at)
       VALUES (?, ?, ?, ?, ?)`
    ).run(userId, username, displayName, passwordHash, now);

    const sessionToken = createSession(userId);
    const response = NextResponse.json(
      {
        user: { id: userId, username, displayName },
      },
      { status: 201 }
    );

    response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error("POST /api/auth/register error:", error);
    return NextResponse.json(
      { error: "Не удалось зарегистрироваться" },
      { status: 500 }
    );
  }
}
