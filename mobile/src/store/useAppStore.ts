import { create } from 'zustand';
import {
  ABUJA_VENUES,
  SEED_BOOKINGS,
  SEED_CHATS,
  SEED_GIGS,
  SEED_SKILLS,
} from '@/data/seed';
import { AvailabilityStatus, Booking, BookingStatus, Conversation, Gig, InAppNotification, Skill, SocialLink, SocialPlatform, UserRole, Venue } from '@/types/models';

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  stageName: string;
}

interface AppState {
  role: UserRole;
  sessionUser: SessionUser | null;
  selectedArea: string;
  gigs: Gig[];
  bookings: Booking[];
  skills: Skill[];
  socialLinks: SocialLink[];
  notifications: InAppNotification[];
  chats: Conversation[];
  calendarDays: Record<string, AvailabilityStatus>;
  setRole: (role: UserRole) => void;
  setSessionUser: (user: SessionUser | null) => void;
  setSelectedArea: (area: string) => void;
  applyToGig: (gigId: string, roleName: string, quotedFee: number) => void;
  advanceBookingStatus: (bookingId: string, nextStatus: BookingStatus, note: string) => void;
  submitBookingReview: (bookingId: string, stars: number, feedback: string) => void;
  markAllNotificationsRead: () => void;
  publishGig: (input: {
    id?: string;
    title: string;
    category: string;
    budget: number;
    venueId?: string;
    customVenue?: Venue;
    gateInstructions: string;
    roles: Array<{ name: string; count: number }>;
  }) => void;
  cycleCalendarDay: (dateKey: string) => void;
  addSkill: (skill: Omit<Skill, 'id'>) => void;
  addSocialLink: (platform: SocialPlatform, url: string) => void;
  removeSocialLink: (id: string) => void;
  sendMessage: (chatId: string, text: string) => void;
  markChatRead: (chatId: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  role: 'musician',
  sessionUser: null,
  selectedArea: 'All Abuja (FCT)',
  gigs: SEED_GIGS,
  bookings: SEED_BOOKINGS,
  skills: SEED_SKILLS,
  socialLinks: [
    { id: 'sl1', platform: 'Instagram', url: 'https://instagram.com/tobisticks_abj' },
    { id: 'sl2', platform: 'Spotify', url: 'https://open.spotify.com/artist/gigmasta-demo' },
    { id: 'sl3', platform: 'Audiomack', url: 'https://audiomack.com/tobisticks' },
  ],
  notifications: [
    { id: 'n1', title: '96% Gig Match · Maitama', body: 'Saturday Wedding Reception Band needs 1 Drummer.', time: '12m ago', unread: true },
    { id: 'n2', title: 'Payment Held · GM-ABJ-2041', body: '₦90,000 secured for Jabi Lakefront Acoustic Night.', time: '2h ago', unread: true },
    { id: 'n3', title: 'Badge Review Update', body: 'Email & Phone verified. ID (NIN/ID) review pending.', time: 'Yesterday', unread: false },
  ],
  chats: SEED_CHATS,
  calendarDays: {
    '2027-01-09': 'unavailable',
    '2027-01-10': 'unavailable',
    '2027-01-14': 'unavailable',
    '2027-01-15': 'unavailable',
    '2027-01-19': 'unavailable',
    '2027-01-20': 'unavailable',
    '2027-01-21': 'unavailable',
    '2027-01-22': 'unavailable',
    '2027-01-23': 'unavailable',
    '2027-01-24': 'unavailable',
    '2027-01-25': 'unavailable',
    '2027-01-26': 'unavailable',
    '2027-01-27': 'unavailable',
    '2027-01-28': 'unavailable',
    '2027-01-29': 'unavailable',
    '2027-01-30': 'unavailable',
    '2027-01-31': 'unavailable',
    '2026-12-22': 'selected',
    '2026-12-23': 'unavailable',
    '2026-12-25': 'booked',
    '2026-12-27': 'selected',
    '2026-12-31': 'selected',
  },

  setRole: (role) => set({ role }),
  setSessionUser: (sessionUser) => set({ sessionUser }),
  setSelectedArea: (selectedArea) => set({ selectedArea }),

  applyToGig: (gigId, roleName, quotedFee) =>
    set((state) => {
      const gig = state.gigs.find((g) => g.id === gigId);
      if (!gig) return state;
      const newBooking: Booking = {
        id: `b_${Date.now()}`,
        ref: `GM-ABJ-${Math.floor(2100 + Math.random() * 800)}`,
        title: gig.title,
        counterparty: gig.organiser,
        role: roleName,
        area: gig.area,
        date: gig.date,
        time: gig.time,
        fee: quotedFee,
        commissionPct: 10,
        status: 'Submitted',
        paymentState: 'Awaiting organiser confirmation',
        venue: gig.venue,
        history: [{ label: `Applied as ${roleName}`, time: 'Just now' }],
        reviewed: false,
      };
      return {
        gigs: state.gigs.map((g) => (g.id === gigId ? { ...g, applied: true } : g)),
        bookings: [newBooking, ...state.bookings],
      };
    }),

  advanceBookingStatus: (bookingId, nextStatus, note) =>
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: nextStatus,
              paymentState:
                nextStatus === 'Completed' ? 'Eligible for payout release' : b.paymentState,
              history: [...b.history, { label: note, time: 'Just now' }],
            }
          : b
      ),
    })),

  submitBookingReview: (bookingId, stars, feedback) =>
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              reviewed: true,
              history: [
                ...b.history,
                { label: `Reviewed ${b.counterparty} (${stars}★) — ${feedback.slice(0, 48)}`, time: 'Just now' },
              ],
            }
          : b
      ),
    })),

  markAllNotificationsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, unread: false })),
    })),

  publishGig: ({ id, title, category, budget, venueId, customVenue, gateInstructions, roles }) =>
    set((state) => {
      const baseVenue =
        customVenue ?? ABUJA_VENUES.find((v) => v.id === venueId) ?? ABUJA_VENUES[0];
      const newGig: Gig = {
        id: id ?? `g_${Date.now()}`,
        title: title.trim() || `${category} Live Band Needed`,
        category,
        organiser: state.sessionUser?.stageName || 'You (Organiser)',
        organiserVerified: true,
        area: baseVenue.area,
        date: 'Sat, 2 Jan',
        time: '3:00 PM – 9:00 PM',
        budget,
        positions: roles.map((r) => ({ role: r.name, needed: r.count, filled: 0 })),
        genres: ['Gospel', 'Afrobeats'],
        matchScore: 98,
        venue: { ...baseVenue, gateInstructions, pinConfirmed: true },
        description: 'Published with a confirmed event-entrance pin.',
      };
      return { gigs: [newGig, ...state.gigs], role: 'musician' };
    }),

  cycleCalendarDay: (dateKey) =>
    set((state) => {
      const cur = state.calendarDays[dateKey] ?? 'available';
      if (cur === 'booked') return state;
      const order: AvailabilityStatus[] = ['available', 'selected', 'unavailable'];
      const next = order[(order.indexOf(cur) + 1) % order.length];
      return { calendarDays: { ...state.calendarDays, [dateKey]: next } };
    }),

  addSkill: (skill) =>
    set((state) => ({
      skills: [...state.skills, { ...skill, id: `s_${Date.now()}` }],
    })),

  addSocialLink: (platform, url) =>
    set((state) => ({
      socialLinks: [...state.socialLinks, { id: `sl_${Date.now()}`, platform, url }],
    })),

  removeSocialLink: (id) =>
    set((state) => ({
      socialLinks: state.socialLinks.filter((l) => l.id !== id),
    })),

  sendMessage: (chatId, text) =>
    set((state) => ({
      chats: state.chats.map((c) =>
        c.id === chatId
          ? { ...c, messages: [...c.messages, { from: 'me', text, time: 'Now' }] }
          : c
      ),
    })),

  markChatRead: (chatId) =>
    set((state) => ({
      chats: state.chats.map((c) => (c.id === chatId ? { ...c, unread: 0 } : c)),
    })),
}));
