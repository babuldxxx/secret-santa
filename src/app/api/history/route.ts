import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { RoomHistoryItem } from "@/lib/types";

interface HistoryQueryRow {
  id: string;
  title: string;
  budget: string;
  exchange_date: string;
  status: "open" | "drawn";
  organizer_token: string;
  owner_user_id: string | null;
  created_at: string;
  participant_count: number;
  my_participant_token: string | null;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ rooms: [] });
  }

  const db = getDb();
  const rows = db
    .prepare(
      `SELECT
         r.id,
         r.title,
         r.budget,
         r.exchange_date,
         r.status,
         r.organizer_token,
         r.owner_user_id,
         r.created_at,
         (SELECT COUNT(*) FROM participants p2 WHERE p2.room_id = r.id) AS participant_count,
         (SELECT p3.secret_token FROM participants p3 WHERE p3.room_id = r.id AND p3.user_id = ? LIMIT 1) AS my_participant_token
       FROM rooms r
       WHERE r.owner_user_id = ?
          OR EXISTS (SELECT 1 FROM participants p WHERE p.room_id = r.id AND p.user_id = ?)
       ORDER BY r.created_at DESC`
    )
    .all(user.id, user.id, user.id) as unknown as HistoryQueryRow[];

  const rooms: RoomHistoryItem[] = rows.map((r) => {
    const isOwner = r.owner_user_id === user.id;
    const isPart = Boolean(r.my_participant_token);
    return {
      id: r.id,
      title: r.title,
      budget: r.budget,
      exchangeDate: r.exchange_date,
      status: r.status,
      participantCount: r.participant_count,
      role: isOwner && isPart ? "both" : isOwner ? "organizer" : "participant",
      organizerToken: isOwner ? r.organizer_token : undefined,
      participantToken: r.my_participant_token ?? undefined,
      createdAt: r.created_at,
    };
  });

  return NextResponse.json({ rooms });
}
