export type ThemeId = "cozy" | "cyber" | "bento";

export interface UserPublic {
  id: string;
  username: string;
  displayName: string;
}

export interface RoomHistoryItem {
  id: string;
  title: string;
  budget: string;
  exchangeDate: string;
  status: "open" | "drawn";
  participantCount: number;
  role: "organizer" | "participant" | "both";
  organizerToken?: string;
  participantToken?: string;
  createdAt: string;
}

export interface RoomPublic {
  id: string;
  title: string;
  budget: string;
  exchangeDate: string;
  status: "open" | "drawn";
  createdAt: string;
  participantCount: number;
  participants: ParticipantPublic[];
}

export interface ParticipantPublic {
  id: string;
  name: string;
  roleOrTeam: string;
  hasWishlist: boolean;
  hasRevealed: boolean;
}

export interface MyParticipantView {
  id: string;
  name: string;
  roleOrTeam: string;
  wishlist: string;
  antiWishlist: string;
  secretToken: string;
  hasRevealed: boolean;
  assignedTo: {
    id: string;
    name: string;
    roleOrTeam: string;
    wishlist: string;
    antiWishlist: string;
  } | null;
}

export interface AnonymousMessage {
  id: string;
  senderRole: "santa" | "recipient";
  text: string;
  createdAt: string;
}
