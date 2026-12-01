// Bank virtual-tour data: 10 locations, each with a real photo, copy, and
// interactive hotspots that link to neighbouring locations.
export type Hotspot = { x: number; y: number; target: string; label: string };
export type TourLocation = {
  id: string;
  name: string;
  short: string;       // one line for cards / viewer
  description: string; // longer blurb
  image: string;
  hotspots: Hotspot[];
};

export const LOCATIONS: TourLocation[] = [
  {
    id: 'exterior', name: 'Main Entrance', short: 'Our landmark headquarters',
    description: 'The VulnBank headquarters — a classical façade meeting modern engineering. Step through the colonnade into the lobby.',
    image: '/tour/exterior.jpg',
    hotspots: [{ x: 50, y: 72, target: 'reception', label: 'Enter the lobby' }],
  },
  {
    id: 'reception', name: 'Reception', short: 'A warm, guided welcome',
    description: 'Our concierge desk greets every visitor, directs you to the right department, and books appointments on the spot.',
    image: '/tour/reception.jpg',
    hotspots: [
      { x: 30, y: 60, target: 'hall', label: 'Banking hall' },
      { x: 74, y: 66, target: 'lounge', label: 'Waiting lounge' },
    ],
  },
  {
    id: 'hall', name: 'Main Banking Hall', short: 'The heart of the branch',
    description: 'A light-filled hall where everyday banking happens — accounts, deposits, and quick enquiries across open service points.',
    image: '/tour/hall.jpg',
    hotspots: [
      { x: 22, y: 64, target: 'service', label: 'Customer service' },
      { x: 52, y: 70, target: 'teller', label: 'Teller counters' },
      { x: 80, y: 60, target: 'consultation', label: 'Private offices' },
    ],
  },
  {
    id: 'service', name: 'Customer Service', short: 'Advisors ready to help',
    description: 'Dedicated advisors handle onboarding, cards, disputes and day-to-day support at comfortable, private-feeling desks.',
    image: '/tour/service.jpg',
    hotspots: [
      { x: 28, y: 66, target: 'teller', label: 'Teller counters' },
      { x: 76, y: 62, target: 'meeting', label: 'Meeting rooms' },
    ],
  },
  {
    id: 'teller', name: 'Cashier & Teller Counters', short: 'Fast, secure transactions',
    description: 'Secure teller stations for cash, cheques, foreign currency and instant card services — with contactless everywhere.',
    image: '/tour/teller.jpg',
    hotspots: [
      { x: 26, y: 64, target: 'hall', label: 'Banking hall' },
      { x: 74, y: 68, target: 'atm', label: 'ATM area' },
    ],
  },
  {
    id: 'consultation', name: 'Private Consultation', short: 'Advice in confidence',
    description: 'Soundproof offices for mortgages, investments and wealth planning — where decisions get the privacy they deserve.',
    image: '/tour/consultation.jpg',
    hotspots: [
      { x: 30, y: 60, target: 'meeting', label: 'Meeting rooms' },
      { x: 76, y: 64, target: 'corporate', label: 'Corporate banking' },
    ],
  },
  {
    id: 'meeting', name: 'Meeting Rooms', short: 'Where plans take shape',
    description: 'Elegant boardrooms with city views for reviews, signings and corporate sessions — fully equipped and bookable.',
    image: '/tour/meeting.jpg',
    hotspots: [
      { x: 30, y: 66, target: 'corporate', label: 'Corporate banking' },
      { x: 76, y: 62, target: 'consultation', label: 'Private offices' },
    ],
  },
  {
    id: 'corporate', name: 'Corporate Banking', short: 'Built for business',
    description: 'A dedicated floor for business clients — treasury, lending and relationship managers working side by side.',
    image: '/tour/corporate.jpg',
    hotspots: [
      { x: 28, y: 64, target: 'hall', label: 'Banking hall' },
      { x: 74, y: 66, target: 'meeting', label: 'Meeting rooms' },
    ],
  },
  {
    id: 'atm', name: 'ATM Area', short: '24/7 self-service',
    description: 'A secure, always-open vestibule of ATMs and smart machines for cash, deposits and card management around the clock.',
    image: '/tour/atm.jpg',
    hotspots: [
      { x: 30, y: 66, target: 'teller', label: 'Teller counters' },
      { x: 74, y: 62, target: 'reception', label: 'Back to reception' },
    ],
  },
  {
    id: 'lounge', name: 'Waiting Lounge', short: 'Comfort while you wait',
    description: 'A calm lounge with seating, refreshments and Wi-Fi — because waiting at the bank should never feel like waiting.',
    image: '/tour/lounge.jpg',
    hotspots: [
      { x: 30, y: 64, target: 'reception', label: 'Reception' },
      { x: 74, y: 66, target: 'service', label: 'Customer service' },
    ],
  },
];

export const byId = (id: string) => LOCATIONS.find((l) => l.id === id) ?? LOCATIONS[0];
