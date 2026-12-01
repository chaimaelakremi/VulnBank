// Bank virtual-environment data.
//  - navpoints: doorways/paths you walk through to move to another space.
//  - objects:   things in the scene you inspect (hover reveals, click opens a detail panel).
export type NavPoint = { x: number; y: number; target: string; label: string };
export type SceneObject = { x: number; y: number; icon: string; title: string; detail: string; chips?: string[] };
export type TourLocation = {
  id: string;
  name: string;
  short: string;
  description: string;
  image: string;
  navpoints: NavPoint[];
  objects: SceneObject[];
};

export const LOCATIONS: TourLocation[] = [
  {
    id: 'exterior', name: 'Main Entrance', short: 'Our landmark headquarters',
    description: 'The VulnBank headquarters — a classical façade meeting modern engineering.',
    image: '/tour/exterior.jpg',
    navpoints: [{ x: 50, y: 82, target: 'reception', label: 'Walk inside' }],
    objects: [
      { x: 50, y: 48, icon: 'clock', title: 'Opening hours', detail: 'Mon–Fri 9:00–17:30. Self-service ATMs are available 24/7 in the vestibule.', chips: ['Mon–Fri 9–17:30', 'ATMs 24/7'] },
      { x: 20, y: 60, icon: 'shield', title: 'Since 1897', detail: 'A bank built on trust — classical on the outside, radically modern within.', chips: ['Est. 1897', 'Insured*'] },
    ],
  },
  {
    id: 'reception', name: 'Reception', short: 'A warm, guided welcome',
    description: 'Our concierge greets every visitor and directs you to the right department.',
    image: '/tour/reception.jpg',
    navpoints: [
      { x: 28, y: 80, target: 'hall', label: 'To the banking hall' },
      { x: 74, y: 80, target: 'lounge', label: 'To the lounge' },
    ],
    objects: [
      { x: 50, y: 52, icon: 'phone', title: 'Concierge desk', detail: 'Book an appointment, ask a question, or get directed to the right team. We reply within one business day.', chips: ['Appointments', '+1 (555) 020-1897'] },
    ],
  },
  {
    id: 'hall', name: 'Main Banking Hall', short: 'The heart of the branch',
    description: 'A light-filled hall where everyday banking happens.',
    image: '/tour/hall.jpg',
    navpoints: [
      { x: 18, y: 82, target: 'service', label: 'Customer service' },
      { x: 50, y: 85, target: 'teller', label: 'Teller counters' },
      { x: 82, y: 82, target: 'consultation', label: 'Private offices' },
    ],
    objects: [
      { x: 40, y: 50, icon: 'card', title: 'Personal banking', detail: 'Current & savings accounts, cards, instant transfers and everyday payments — opened in minutes.', chips: ['Accounts', 'Cards', 'Instant transfers'] },
    ],
  },
  {
    id: 'service', name: 'Customer Service', short: 'Advisors ready to help',
    description: 'Dedicated advisors handle onboarding, cards, disputes and day-to-day support.',
    image: '/tour/service.jpg',
    navpoints: [
      { x: 24, y: 82, target: 'teller', label: 'Teller counters' },
      { x: 78, y: 82, target: 'meeting', label: 'Meeting rooms' },
    ],
    objects: [
      { x: 48, y: 50, icon: 'advisor', title: 'Advisor desk', detail: 'Onboarding, card issues, disputes and account changes — handled face to face, or online 24/7.', chips: ['Onboarding', 'Disputes', '24/7 online'] },
    ],
  },
  {
    id: 'teller', name: 'Cashier & Teller Counters', short: 'Fast, secure transactions',
    description: 'Secure teller stations for cash, cheques, foreign currency and card services.',
    image: '/tour/teller.jpg',
    navpoints: [
      { x: 24, y: 84, target: 'hall', label: 'Banking hall' },
      { x: 76, y: 84, target: 'atm', label: 'ATM area' },
    ],
    objects: [
      { x: 52, y: 46, icon: 'cash', title: 'Teller window', detail: 'Cash, cheques, foreign currency and instant card services — contactless everywhere.', chips: ['Cash & cheques', 'FX', 'Contactless'] },
    ],
  },
  {
    id: 'consultation', name: 'Private Consultation', short: 'Advice in confidence',
    description: 'Soundproof offices for mortgages, investments and wealth planning.',
    image: '/tour/consultation.jpg',
    navpoints: [
      { x: 26, y: 82, target: 'meeting', label: 'Meeting rooms' },
      { x: 78, y: 82, target: 'corporate', label: 'Corporate banking' },
    ],
    objects: [
      { x: 48, y: 50, icon: 'advisor', title: 'Wealth advisor', detail: 'Mortgages, investments and long-term planning — in a private, soundproof setting.', chips: ['Mortgages', 'Investments', 'Planning'] },
    ],
  },
  {
    id: 'meeting', name: 'Meeting Rooms', short: 'Where plans take shape',
    description: 'Elegant boardrooms with city views for reviews, signings and corporate sessions.',
    image: '/tour/meeting.jpg',
    navpoints: [
      { x: 26, y: 84, target: 'corporate', label: 'Corporate banking' },
      { x: 78, y: 84, target: 'consultation', label: 'Private offices' },
    ],
    objects: [
      { x: 50, y: 48, icon: 'users', title: 'Boardroom', detail: 'Fully-equipped, bookable boardrooms with city views for reviews, signings and sessions.', chips: ['Bookable', 'AV-equipped', 'City views'] },
    ],
  },
  {
    id: 'corporate', name: 'Corporate Banking', short: 'Built for business',
    description: 'A dedicated floor for business clients — treasury, lending and relationship managers.',
    image: '/tour/corporate.jpg',
    navpoints: [
      { x: 24, y: 82, target: 'hall', label: 'Banking hall' },
      { x: 78, y: 82, target: 'meeting', label: 'Meeting rooms' },
    ],
    objects: [
      { x: 46, y: 50, icon: 'briefcase', title: 'Business desk', detail: 'Corporate accounts, treasury, lending and a dedicated relationship manager for every client.', chips: ['Corporate accounts', 'Treasury', 'Lending'] },
    ],
  },
  {
    id: 'atm', name: 'ATM Area', short: '24/7 self-service',
    description: 'A secure, always-open vestibule of ATMs and smart machines.',
    image: '/tour/atm.jpg',
    navpoints: [
      { x: 28, y: 84, target: 'teller', label: 'Teller counters' },
      { x: 76, y: 84, target: 'reception', label: 'Back to reception' },
    ],
    objects: [
      { x: 42, y: 52, icon: 'atm', title: 'Smart ATM', detail: 'Withdraw, deposit and manage cards around the clock. Cardless withdrawals via the app.', chips: ['24/7', 'Deposit & withdraw', 'Cardless'] },
    ],
  },
  {
    id: 'lounge', name: 'Waiting Lounge', short: 'Comfort while you wait',
    description: 'A calm lounge with seating, refreshments and Wi-Fi.',
    image: '/tour/lounge.jpg',
    navpoints: [
      { x: 28, y: 84, target: 'reception', label: 'Reception' },
      { x: 76, y: 84, target: 'service', label: 'Customer service' },
    ],
    objects: [
      { x: 38, y: 54, icon: 'coffee', title: 'Refreshments', detail: 'Help yourself to coffee and water while you wait — because waiting should never feel like waiting.', chips: ['Coffee & water', 'Seating'] },
      { x: 70, y: 50, icon: 'wifi', title: 'Free Wi-Fi', detail: 'Fast, secure guest Wi-Fi throughout every branch.', chips: ['Guest Wi-Fi', 'Secure'] },
    ],
  },
];

export const byId = (id: string) => LOCATIONS.find((l) => l.id === id) ?? LOCATIONS[0];
