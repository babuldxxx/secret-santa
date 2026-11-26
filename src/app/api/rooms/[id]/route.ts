import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import type { MyParticipantView, RoomPublic } from "@/lib/types";

interface RoomRow {
  id: string;
  title: string;
  budget: string;
  exchange_date: string;
  organizer_token: string;
  status: "open" | "drawn";
  created_at: string;
}

interface ParticipantRow {
  id: string;
  room_id: string;
  name: string;
  role_or_team: string;
  wishlist: string;
  anti_wishlist: string;
  secret_token: string;
  assigned_to_id: string | null;
  has_revealed: number;
  created_at: string;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const url = new URL(request.url);
    const token = url.searchParams.get("token");
    const orgToken = url.searchParams.get("org");

    const db = getDb();
    const room = db
      .prepare(`SELECT * FROM rooms WHERE id = ?`)
      .get(id) as unknown as RoomRow | undefined;

    if (!room) {
      return NextResponse.json(
        { error: "Комната не найдена" },
        { status: 404 }
      );
    }

    const rows = db
      .prepare(
        `SELECT * FROM participants WHERE room_id = ? ORDER BY created_at ASC`
      )
      .all(id) as unknown as ParticipantRow[];

    const publicRoom: RoomPublic = {
      id: room.id,
      title: room.title,
      budget: room.budget,
      exchangeDate: room.exchange_date,
      status: room.status,
      createdAt: room.created_at,
      participantCount: rows.length,
      participants: rows.map((p) => ({
        id: p.id,
        name: p.name,
        roleOrTeam: p.role_or_team,
        hasWishlist: Boolean(p.wishlist.trim()),
        hasRevealed: Boolean(p.has_revealed),
      })),
    };

    let me: MyParticipantView | null = null;
    if (token) {
      const found = rows.find((p) => p.secret_token === token);
      if (found) {
        const target = found.assigned_to_id
          ? rows.find((p) => p.id === found.assigned_to_id) ?? null
          : null;

        me = {
          id: found.id,
          name: found.name,
          roleOrTeam: found.role_or_team,
          wishlist: found.wishlist,
          antiWishlist: found.anti_wishlist,
          secretToken: found.secret_token,
          hasRevealed: Boolean(found.has_revealed),
          assignedTo: target
            ? {
                id: target.id,
                name: target.name,
                roleOrTeam: target.role_or_team,
                wishlist: target.wishlist,
                antiWishlist: target.anti_wishlist,
              }
            : null,
        };
      }
    }

    const isOrganizer = Boolean(orgToken && orgToken === room.organizer_token);

    return NextResponse.json({
      room: publicRoom,
      me,
      isOrganizer,
    });
  } catch (error) {
    console.error("GET /api/rooms/[id] error:", error);
    return NextResponse.json(
      { error: "Ошибка загрузки комнаты" },
      { status: 500 }
    );
  }
}
