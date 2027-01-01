import { create } from 'zustand';

export interface BandProfile {
  id: string;
  name: string;
  area: string;
  genres: string;
  members: string[];
  rateNgn: number;
  rating: number;
  requested: boolean;
}

export interface StudioListing {
  id: string;
  name: string;
  studioType: 'Recording Studio' | 'Rehearsal Room' | 'Mixing & Mastering' | 'Live Sound Rental';
  area: string;
  hourlyRateNgn: number;
  equipment: string;
  booked: boolean;
}

export interface GearListing {
  id: string;
  title: string;
  category: string;
  listingType: 'For Sale' | 'For Rent';
  condition: string;
  priceNgn: number;
  area: string;
  enquired: boolean;
}

export interface LessonListing {
  id: string;
  title: string;
  tutor: string;
  instrument: string;
  level: string;
  format: string;
  priceNgn: number;
  booked: boolean;
}

interface R3State {
  bands: BandProfile[];
  studios: StudioListing[];
  gear: GearListing[];
  lessons: LessonListing[];
  requestBand: (id: string) => void;
  bookStudio: (id: string) => void;
  enquireGear: (id: string) => void;
  bookLesson: (id: string) => void;
}

export const useR3Store = create<R3State>((set) => ({
  bands: [
    {
      id: 'bd1',
      name: 'Abuja Groove Collective',
      area: 'Maitama',
      genres: 'Afrobeats, Highlife, Pop',
      members: ['Drums', 'Keys', 'Bass', 'Lead Guitar', '2 Vocals'],
      rateNgn: 480000,
      rating: 4.9,
      requested: false,
    },
    {
      id: 'bd2',
      name: 'Zion Praise Ensemble',
      area: 'Wuse II',
      genres: 'Gospel, Contemporary Worship',
      members: ['Drums', 'Piano', 'Bass', 'Sax', '3 Choir Vocals'],
      rateNgn: 350000,
      rating: 5.0,
      requested: false,
    },
  ],
  studios: [
    {
      id: 'st1',
      name: 'Zuma Analog Lab',
      studioType: 'Recording Studio',
      area: 'Wuse II',
      hourlyRateNgn: 25000,
      equipment: 'Neumann U87, Apollo x8p, live drum room',
      booked: false,
    },
    {
      id: 'st2',
      name: 'Kubwa Sound Rehearsal Hall',
      studioType: 'Rehearsal Room',
      area: 'Kubwa',
      hourlyRateNgn: 12000,
      equipment: 'Full backline drums, Yamaha Motif, 2x PA tops',
      booked: false,
    },
    {
      id: 'st3',
      name: 'Gwarinpa Mix Suite',
      studioType: 'Mixing & Mastering',
      area: 'Gwarinpa',
      hourlyRateNgn: 18000,
      equipment: 'Genelec monitors, Pro Tools & Logic rigs',
      booked: false,
    },
  ],
  gear: [
    {
      id: 'gr1',
      title: 'Roland Fantom-08 Keyboard',
      category: 'Keyboards',
      listingType: 'For Rent',
      condition: 'Like New',
      priceNgn: 45000,
      area: 'Maitama',
      enquired: false,
    },
    {
      id: 'gr2',
      title: 'Shure SM58 Vocal Mic (Pair)',
      category: 'Microphones',
      listingType: 'For Sale',
      condition: 'Good',
      priceNgn: 195000,
      area: 'Jabi',
      enquired: false,
    },
    {
      id: 'gr3',
      title: 'Pearl Export 5-Piece Drum Shell Pack',
      category: 'Drums',
      listingType: 'For Rent',
      condition: 'Good',
      priceNgn: 35000,
      area: 'Kubwa',
      enquired: false,
    },
  ],
  lessons: [
    {
      id: 'ls1',
      title: 'Afrobeats & Gospel Pocket Drumming',
      tutor: 'Tobi "Sticks"',
      instrument: 'Drums',
      level: 'All Levels',
      format: 'Hybrid',
      priceNgn: 15000,
      booked: false,
    },
    {
      id: 'ls2',
      title: 'Harmony & Choir Vocal Coaching',
      tutor: 'Chidinma Nwosu',
      instrument: 'Vocals',
      level: 'Intermediate',
      format: 'In-Person (Abuja)',
      priceNgn: 20000,
      booked: false,
    },
    {
      id: 'ls3',
      title: 'Modern Praise Keyboard Voicings',
      tutor: 'Samuel Adeyemi',
      instrument: 'Keyboard',
      level: 'Beginner',
      format: 'Online / Remote',
      priceNgn: 12000,
      booked: false,
    },
  ],

  requestBand: (id) =>
    set((s) => ({
      bands: s.bands.map((b) => (b.id === id ? { ...b, requested: true } : b)),
    })),
  bookStudio: (id) =>
    set((s) => ({
      studios: s.studios.map((st) => (st.id === id ? { ...st, booked: true } : st)),
    })),
  enquireGear: (id) =>
    set((s) => ({
      gear: s.gear.map((g) => (g.id === id ? { ...g, enquired: true } : g)),
    })),
  bookLesson: (id) =>
    set((s) => ({
      lessons: s.lessons.map((l) => (l.id === id ? { ...l, booked: true } : l)),
    })),
}));
