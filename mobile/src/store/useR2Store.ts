import { create } from 'zustand';

export interface FeedPost {
  id: string;
  author: string;
  initials: string;
  role: string;
  time: string;
  tag: 'Availability' | 'Collab Request' | 'Gig Promo' | 'Release';
  text: string;
  likes: number;
  liked: boolean;
}

export interface CommunityItem {
  id: string;
  name: string;
  members: string;
  scope: string;
  joined: boolean;
}

export interface CollabRoom {
  id: string;
  title: string;
  status: string;
  members: string[];
  files: number;
}

export interface StoreTrack {
  id: string;
  title: string;
  artist: string;
  genre: string;
  priceNgn: number;
  unlocked: boolean;
}

export interface DigitalAsset {
  id: string;
  title: string;
  creator: string;
  assetType: 'Loop Pack' | 'Stems' | 'Sample Pack' | 'Beat';
  licenseTier: 'Personal' | 'Commercial' | 'Exclusive';
  priceNgn: number;
  purchased: boolean;
}

export interface WalletTxn {
  id: string;
  label: string;
  amount: string;
  positive: boolean;
  status: string;
}

interface R2State {
  posts: FeedPost[];
  communities: CommunityItem[];
  collabRooms: CollabRoom[];
  tracks: StoreTrack[];
  assets: DigitalAsset[];
  weeklySubActive: boolean;
  walletGross: number;
  walletCommission: number;
  walletPending: number;
  walletAvailable: number;
  txns: WalletTxn[];
  toggleLike: (id: string) => void;
  addPost: (tag: FeedPost['tag'], text: string) => void;
  toggleCommunity: (id: string) => void;
  createCollabRoom: (title: string) => void;
  toggleWeeklySub: () => void;
  purchaseTrack: (id: string) => void;
  publishTrack: (title: string, genre: string) => void;
  purchaseAsset: (id: string) => void;
  requestWithdrawal: (amountNgn: number) => void;
}

export const useR2Store = create<R2State>((set) => ({
  posts: [
    {
      id: 'f1',
      author: 'Chidinma Nwosu',
      initials: 'CN',
      role: 'Lead Vocalist · Wuse II',
      time: '2h ago',
      tag: 'Availability',
      text: 'Open for Saturday evening wedding or gala sets around Maitama & Asokoro. Gospel, Afro-Soul & Jazz repertoire.',
      likes: 38,
      liked: false,
    },
    {
      id: 'f2',
      author: 'Samuel Adeyemi',
      initials: 'SA',
      role: 'Producer · Jabi',
      time: '5h ago',
      tag: 'Collab Request',
      text: 'Tracking an Afro-Gospel EP next week. Looking for a live talking drum player & tenor harmony vocalist!',
      likes: 54,
      liked: false,
    },
  ],
  communities: [
    { id: 'cm1', name: 'Abuja Musicians Community', members: '1,240', scope: 'State', joined: true },
    { id: 'cm2', name: 'Kubwa Music Network', members: '310', scope: 'Area', joined: true },
    { id: 'cm3', name: 'Gwarinpa Instrumentalists', members: '428', scope: 'Area', joined: false },
    { id: 'cm4', name: 'FCT Producers & Engineers', members: '285', scope: 'Category', joined: false },
  ],
  collabRooms: [
    { id: 'cr1', title: 'Afro Gospel Project', status: 'In Progress', members: ['Drums', 'Keys', 'Bass', 'Vocals'], files: 6 },
    { id: 'cr2', title: 'Abuja Jazz Tribute Live', status: 'Rehearsing', members: ['Sax', 'Guitar', 'Drums'], files: 3 },
  ],
  tracks: [
    { id: 'mt1', title: 'Grace Flows (Live Session)', artist: 'Chidinma Nwosu', genre: 'Gospel', priceNgn: 500, unlocked: false },
    { id: 'mt2', title: 'Maitama Sunset Groove', artist: 'Ibrahim Musa', genre: 'Afro-Jazz', priceNgn: 500, unlocked: false },
    { id: 'mt3', title: 'Kubwa Praise Pocket', artist: 'Tobi "Sticks"', genre: 'Instrumental', priceNgn: 500, unlocked: true },
  ],
  assets: [
    { id: 'da1', title: 'Abuja Highlife Drum Loops Vol. 1', creator: 'Tobi "Sticks"', assetType: 'Loop Pack', licenseTier: 'Commercial', priceNgn: 4500, purchased: false },
    { id: 'da2', title: 'Gospel Worship Pad Stems (12 Keys)', creator: 'Samuel Adeyemi', assetType: 'Stems', licenseTier: 'Commercial', priceNgn: 6000, purchased: false },
    { id: 'da3', title: 'Afrobeats Guitar Lick Pack', creator: 'Kelechi Eze', assetType: 'Sample Pack', licenseTier: 'Personal', priceNgn: 3500, purchased: false },
    { id: 'da4', title: 'Midnight Praise Type Beat', creator: 'Samuel Adeyemi', assetType: 'Beat', licenseTier: 'Exclusive', priceNgn: 25000, purchased: false },
  ],
  weeklySubActive: false,
  walletGross: 345000,
  walletCommission: 34500,
  walletPending: 81000,
  walletAvailable: 229500,
  txns: [
    { id: 't1', label: 'Thanksgiving Praise Concert (Booking)', amount: '+₦63,000', positive: true, status: 'Settled' },
    { id: 't2', label: 'Jabi Lakefront Acoustic (Held)', amount: '+₦81,000', positive: true, status: 'Pending' },
    { id: 't3', label: 'Single-Track & Loop Sales (8 unlocks)', amount: '+₦6,400', positive: true, status: 'Settled' },
    { id: 't4', label: 'Withdrawal · GTBank •••• 4812', amount: '−₦100,000', positive: false, status: 'Paid' },
  ],

  toggleLike: (id) =>
    set((s) => ({
      posts: s.posts.map((p) =>
        p.id === id ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : p
      ),
    })),

  addPost: (tag, text) =>
    set((s) => ({
      posts: [
        {
          id: `f_${Date.now()}`,
          author: 'Tobi "Sticks"',
          initials: 'TO',
          role: 'Drummer · Kubwa',
          time: 'Just now',
          tag,
          text,
          likes: 1,
          liked: true,
        },
        ...s.posts,
      ],
    })),

  toggleCommunity: (id) =>
    set((s) => ({
      communities: s.communities.map((c) => {
        if (c.id !== id) return c;
        const nextJoined = !c.joined;
        const count = Number(c.members.replace(/[^\d]/g, '')) || 0;
        const updatedCount = Math.max(0, count + (nextJoined ? 1 : -1));
        return { ...c, joined: nextJoined, members: updatedCount.toLocaleString('en-NG') };
      }),
    })),

  createCollabRoom: (title) =>
    set((s) => ({
      collabRooms: [
        { id: `cr_${Date.now()}`, title, status: 'Planning', members: ['Owner (Drums)'], files: 0 },
        ...s.collabRooms,
      ],
    })),

  toggleWeeklySub: () => set((s) => ({ weeklySubActive: !s.weeklySubActive })),

  purchaseTrack: (id) =>
    set((s) => ({
      tracks: s.tracks.map((t) => (t.id === id ? { ...t, unlocked: true } : t)),
    })),

  publishTrack: (title, genre) =>
    set((s) => ({
      tracks: [
        {
          id: `mt_${Date.now()}`,
          title,
          artist: 'Tobi "Sticks"',
          genre,
          priceNgn: 500,
          unlocked: true,
        },
        ...s.tracks,
      ],
    })),

  purchaseAsset: (id) =>
    set((s) => ({
      assets: s.assets.map((a) => (a.id === id ? { ...a, purchased: true } : a)),
    })),

  requestWithdrawal: (amountNgn) =>
    set((s) => ({
      walletAvailable: Math.max(0, s.walletAvailable - amountNgn),
      txns: [
        {
          id: `wd_${Date.now()}`,
          label: 'Withdrawal Request · GTBank •••• 4812',
          amount: `−₦${amountNgn.toLocaleString('en-NG')}`,
          positive: false,
          status: 'Processing',
        },
        ...s.txns,
      ],
    })),
}));
