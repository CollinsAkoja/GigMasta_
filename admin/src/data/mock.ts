export interface VerificationItem {
  id: string;
  name: string;
  stageName: string;
  area: string;
  role: string;
  badgeRequested: 'Identity (NIN/ID)' | 'Portfolio' | 'Organiser Business';
  submitted: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface AdminGig {
  id: string;
  title: string;
  organiser: string;
  area: string;
  date: string;
  budget: number;
  positionsOpen: number;
  pinConfirmed: boolean;
  status: 'Open' | 'Confirmed' | 'Disputed';
}

export interface ModerationReport {
  id: string;
  type: 'Copyright Claim' | 'Spam / Scam' | 'Harassment' | 'Wrong Venue Pin';
  target: string;
  reporter: string;
  severity: 'High' | 'Medium' | 'Low';
  createdAt: string;
  status: 'Open' | 'Escalated' | 'Resolved';
}

export interface LedgerEntry {
  ref: string;
  purpose: 'Booking' | 'Single Track' | 'Weekly Sub' | 'Withdrawal';
  party: string;
  gross: number;
  commission: number;
  net: number;
  status: 'Verified' | 'Held' | 'Paid' | 'Pending';
  timestamp: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  timestamp: string;
}

export const formatNaira = (amount: number) =>
  `₦${Math.round(amount).toLocaleString('en-NG')}`;

export const KPI_STATS = [
  { label: 'Active Musicians (Abuja)', value: '418', delta: '+18% MoM' },
  { label: 'Open Gigs (FCT)', value: '34', delta: '92% pin-confirmed' },
  { label: 'Pending Verifications', value: '12', delta: '4 high priority' },
  { label: 'Gross Booking Volume', value: '₦4.82M', delta: '10% commission' },
];

export const ABUJA_COVERAGE = [
  { area: 'Wuse II / CBD', pros: 96, gigs: 11 },
  { area: 'Maitama / Asokoro', pros: 68, gigs: 9 },
  { area: 'Kubwa', pros: 84, gigs: 5 },
  { area: 'Gwarinpa', pros: 72, gigs: 4 },
  { area: 'Jabi / Life Camp', pros: 53, gigs: 3 },
  { area: 'Lugbe / Apo', pros: 45, gigs: 2 },
];

export const SEED_VERIFICATIONS: VerificationItem[] = [
  {
    id: 'v-101',
    name: 'Tobi Okafor',
    stageName: 'Tobi "Sticks"',
    area: 'Kubwa, FCT',
    role: 'Drummer · Keyboardist',
    badgeRequested: 'Identity (NIN/ID)',
    submitted: '22 Dec · 09:14 AM',
    status: 'Pending',
  },
  {
    id: 'v-102',
    name: 'Amaka Nwankwo',
    stageName: 'Amaka Events Abuja',
    area: 'Maitama, FCT',
    role: 'Event Organiser',
    badgeRequested: 'Organiser Business',
    submitted: '22 Dec · 10:42 AM',
    status: 'Pending',
  },
  {
    id: 'v-103',
    name: 'Ibrahim Musa',
    stageName: 'Ibrahim Sax',
    area: 'Gwarinpa, FCT',
    role: 'Saxophonist · Band Leader',
    badgeRequested: 'Portfolio',
    submitted: '21 Dec · 04:15 PM',
    status: 'Pending',
  },
];

export const SEED_ADMIN_GIGS: AdminGig[] = [
  {
    id: 'GM-G-301',
    title: 'Saturday Wedding Reception Band',
    organiser: 'Amaka Events Abuja',
    area: 'Maitama',
    date: 'Sat, 26 Dec',
    budget: 140000,
    positionsOpen: 3,
    pinConfirmed: true,
    status: 'Open',
  },
  {
    id: 'GM-G-298',
    title: 'Jabi Lakefront Acoustic Night',
    organiser: 'Amaka Events Abuja',
    area: 'Jabi',
    date: 'Fri, 25 Dec',
    budget: 90000,
    positionsOpen: 0,
    pinConfirmed: true,
    status: 'Confirmed',
  },
  {
    id: 'GM-G-295',
    title: 'Year-End Corporate Gala Night',
    organiser: 'Zuma Hospitality Group',
    area: 'Asokoro',
    date: 'Tue, 29 Dec',
    budget: 180000,
    positionsOpen: 3,
    pinConfirmed: true,
    status: 'Open',
  },
  {
    id: 'GM-G-289',
    title: 'Private Birthday Live Set',
    organiser: 'Unverified Host',
    area: 'Lugbe',
    date: 'Sun, 20 Dec',
    budget: 60000,
    positionsOpen: 0,
    pinConfirmed: false,
    status: 'Disputed',
  },
];

export const SEED_REPORTS: ModerationReport[] = [
  {
    id: 'R-44',
    type: 'Copyright Claim',
    target: 'Track: "Midnight Praise Loop" by @djkola_abj',
    reporter: 'Grace Records NG',
    severity: 'High',
    createdAt: '22 Dec · 11:05 AM',
    status: 'Open',
  },
  {
    id: 'R-43',
    type: 'Wrong Venue Pin',
    target: 'Gig GM-G-289 · Lugbe Estate Hall',
    reporter: 'Tobi "Sticks"',
    severity: 'Medium',
    createdAt: '21 Dec · 06:22 PM',
    status: 'Open',
  },
  {
    id: 'R-42',
    type: 'Spam / Scam',
    target: 'Account: @fast_gigs_promo',
    reporter: 'Chidinma Nwosu',
    severity: 'High',
    createdAt: '21 Dec · 01:18 PM',
    status: 'Escalated',
  },
];

export const SEED_LEDGER: LedgerEntry[] = [
  {
    ref: 'GM-PAY-8812',
    purpose: 'Booking',
    party: 'Jabi Lakefront Acoustic Night',
    gross: 90000,
    commission: 9000,
    net: 81000,
    status: 'Held',
    timestamp: '22 Dec · 08:30 AM',
  },
  {
    ref: 'GM-PAY-8809',
    purpose: 'Booking',
    party: 'Thanksgiving Praise Concert',
    gross: 70000,
    commission: 7000,
    net: 63000,
    status: 'Paid',
    timestamp: '19 Dec · 02:11 PM',
  },
  {
    ref: 'GM-PAY-8804',
    purpose: 'Single Track',
    party: 'Kubwa Praise Pocket (Loop Pack)',
    gross: 500,
    commission: 100,
    net: 400,
    status: 'Verified',
    timestamp: '18 Dec · 05:45 PM',
  },
  {
    ref: 'GM-PAY-8799',
    purpose: 'Weekly Sub',
    party: 'Listener Pass · 7 Days',
    gross: 300,
    commission: 60,
    net: 240,
    status: 'Verified',
    timestamp: '18 Dec · 11:02 AM',
  },
];

export const SEED_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'AL-901',
    actor: 'Adaeze Okoro',
    role: 'Super Admin',
    action: 'Updated FCT commission default to 10%',
    target: 'platform_settings.commission_pct',
    timestamp: '22 Dec · 09:00 AM',
  },
  {
    id: 'AL-900',
    actor: 'Yusuf Bello',
    role: 'State Coordinator (FCT)',
    action: 'Approved Phone Verification badge',
    target: 'Chidinma Nwosu',
    timestamp: '21 Dec · 05:18 PM',
  },
  {
    id: 'AL-899',
    actor: 'Ngozi Eze',
    role: 'Moderator',
    action: 'Escalated spam account report R-42',
    target: '@fast_gigs_promo',
    timestamp: '21 Dec · 01:30 PM',
  },
];
