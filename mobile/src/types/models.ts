export type UserRole = 'musician' | 'organiser';

export type AvailabilityStatus = 'available' | 'selected' | 'unavailable' | 'booked';

export interface Venue {
  id: string;
  name: string;
  address: string;
  area: string;
  placeId: string;
  lat: number;
  lng: number;
  gateInstructions: string;
  pinConfirmed: boolean;
  photoUrl?: string;
}

export interface GigPosition {
  role: string;
  needed: number;
  filled: number;
}

export interface Gig {
  id: string;
  title: string;
  category: string;
  organiser: string;
  organiserVerified: boolean;
  area: string;
  date: string;
  time: string;
  budget: number;
  positions: GigPosition[];
  genres: string[];
  matchScore: number;
  venue: Venue;
  description: string;
  applied?: boolean;
}

export interface TalentProfile {
  id: string;
  name: string;
  initials: string;
  area: string;
  distance: string;
  rating: number;
  gigsDone: number;
  skills: string[];
  genres: string[];
  rate: number;
  availability: string;
  verified: string[];
  bio: string;
}

export interface BookingHistoryItem {
  label: string;
  time: string;
}

export type BookingStatus =
  | 'Draft'
  | 'Submitted'
  | 'Awaiting confirmation'
  | 'Awaiting payment'
  | 'Confirmed'
  | 'In progress'
  | 'Completed'
  | 'Cancelled'
  | 'Disputed'
  | 'Refunded';

export interface Booking {
  id: string;
  ref: string;
  title: string;
  counterparty: string;
  role: string;
  area: string;
  date: string;
  time: string;
  fee: number;
  commissionPct: number;
  status: BookingStatus;
  paymentState: string;
  venue: Venue;
  history: BookingHistoryItem[];
  reviewed: boolean;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  level: string;
  years: string;
  rate: string;
  genres: string;
}

export type SocialPlatform =
  | 'Instagram'
  | 'TikTok'
  | 'YouTube'
  | 'X'
  | 'Facebook'
  | 'Spotify'
  | 'Audiomack'
  | 'Apple Music'
  | 'SoundCloud';

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  url: string;
}

export interface ChatMessage {
  from: 'me' | 'them';
  text: string;
  time: string;
}

export interface Conversation {
  id: string;
  name: string;
  initials: string;
  context: string;
  unread: number;
  online: boolean;
  messages: ChatMessage[];
}

export interface InAppNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
}
