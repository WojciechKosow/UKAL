/* Typy wspólnej "bazy" UKAL — te same struktury posłużą później jako kontrakt API. */

export type ServiceId = 'lazienka' | 'gladzie' | 'plytki' | 'panele' | 'gk' | 'drzwi' | 'elektryka' | 'hydraulika';
export type ProjectType = 'lazienka' | 'mieszkanie' | 'wybrane';
export type Standard = 'odswiezenie' | 'standard' | 'premium';
export type Condition = 'deweloperski' | 'wtorny';
export type LeadStatus = 'nowe' | 'ogledziny' | 'kosztorys' | 'zaakceptowane' | 'odrzucone';
export type PaymentStatus = 'paid' | 'due' | 'overdue' | 'future';
export type GalleryCat = 'laz' | 'salon' | 'kuch' | 'syp' | 'gk';

export interface Service {
  id: ServiceId;
  name: string;
  short: string;
  unit: string;
}

export interface Pricing {
  lazienka: number;
  gladzie: number;
  plytki: number;
  panele: number;
  gk: number;
  drzwi: number;
  elektryka: number;
  hydraulika: number;
  std: Record<Standard, number>;
  cond: Record<Condition, number>;
  spread: number;
  weekly: number;
}

export interface Settings {
  nextStart: string;
  crews: string[];
  slotTimes: string[];
  satTimes: string[];
  phone: string;
}

export interface Estimate {
  min: number;
  max: number;
  weeks: number;
}

export interface QuoteLine {
  g: string;
  n: string;
  u: string;
  q: number;
  c: number;
}

export type PayPlan = [string, number][];

export interface Quote {
  total: number;
  sent?: string;
  lines?: QuoteLine[];
  vat?: number;
  pay?: PayPlan;
}

export interface Lead {
  id: string;
  created: string;
  name: string;
  phone: string;
  email: string;
  type: ProjectType;
  area: number;
  baths: number;
  services: ServiceId[];
  standard: Standard;
  cond: Condition;
  materials: string;
  when: string | null;
  budget: string;
  location: string;
  desc: string;
  photos: string[];
  slot: string | null;
  status: LeadStatus;
  estimate: Estimate | null;
  source: string;
  quote?: Quote;
  notify?: { sms: boolean; email: boolean };
}

export interface Stage {
  n: string;
  p: number;
}

export interface DiaryEntry {
  t: string;
  who: string;
  text: string;
  img: string | null;
  client?: boolean;
}

export interface Extra {
  id: string;
  title: string;
  price: number;
  status: 'pending' | 'accepted' | 'rejected';
  created: string;
  note: string;
  accepted?: string;
}

export interface Payment {
  n: string;
  pct: number;
  amt: number;
  due: string;
  status: PaymentStatus;
}

export interface Decision {
  id: string;
  q: string;
  note: string;
  opts: string[];
  choice: number | null;
  due: string;
}

export interface NotifyPrefs {
  sms?: boolean;
  email?: boolean;
  diary?: boolean;
  extras?: boolean;
  payments?: boolean;
}

export interface Project {
  id: string;
  leadId?: string;
  client: string;
  address: string;
  crew: string;
  lead: string;
  start: string;
  end: string;
  title: string;
  code: string;
  value: number;
  stages: Stage[];
  diary: DiaryEntry[];
  extras: Extra[];
  payments: Payment[];
  docs: string[];
  decisions?: Decision[];
  phone?: string;
  email?: string;
  notify?: NotifyPrefs;
}

export interface CalendarBlock {
  crew: string;
  title: string;
  start: string;
  end: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  photos: string[];
  cat: GalleryCat;
  title: string;
  place: string;
  area: string;
  weeks: string;
  services: ServiceId[];
  desc: string;
  visible: boolean;
  featured: boolean;
  created?: string;
}

export interface DB {
  v: 1;
  pricing: Pricing;
  settings: Settings;
  leads: Lead[];
  projects: Project[];
  calendar: CalendarBlock[];
  gallery: GalleryItem[];
  _fix?: number;
}

/** Minimalny zestaw pól potrzebny do wyliczenia widełek. */
export interface EstimateInput {
  type: ProjectType | null;
  area: number;
  baths: number;
  services: ServiceId[];
  standard: Standard;
  cond: Condition;
}
