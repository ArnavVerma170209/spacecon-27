export type EventDay = 1 | 2 | 3;

export interface FixedEvent {
  id: number;
  slug: string;
  name: string;
  day: EventDay;
}

export const EVENT_DAYS: Record<EventDay, { label: string; date: string }> = {
  1: { label: "Day 1", date: "29 January" },
  2: { label: "Day 2", date: "30 January" },
  3: { label: "Day 3", date: "31 January" },
};

export const FIXED_EVENTS: FixedEvent[] = [
  { id: 1, slug: "dark-matter-mystery-moriarity-files", name: "Dark Matter Mystery/Moriarity Files (Detective Game)", day: 1 },
  { id: 2, slug: "gaias-gauntlet-obstacle-run-trajectory", name: "Gaia's Gauntlet/Obstacle Run/ Trajectory", day: 1 },
  { id: 3, slug: "aether-arena", name: "Aether Arena (Gaming event)", day: 1 },
  { id: 4, slug: "num-syndicate", name: "Num Syndicate (Poker)", day: 1 },
  { id: 5, slug: "electra-protocol", name: "Electra Protocol", day: 1 },
  { id: 6, slug: "elemental-odyssey", name: "Elemental Odyssey", day: 1 },
  { id: 7, slug: "model-united-planets", name: "Model United Planets", day: 2 },
  { id: 8, slug: "hackpulse", name: "HackPulse", day: 2 },
  { id: 9, slug: "signal-lost", name: "Signal Lost", day: 2 },
  { id: 10, slug: "capture-the-flag", name: "Capture the Flag", day: 2 },
  { id: 11, slug: "phoenix-payload", name: "Phoenix Payload (Ideathon)", day: 2 },
  { id: 12, slug: "solaris-savant", name: "Solaris Savant (Astronomy Quiz)", day: 3 },
  { id: 13, slug: "integration-bee", name: "Integration Bee", day: 3 },
  { id: 14, slug: "zero-g-auction", name: "Zero-G Auction", day: 3 },
  { id: 15, slug: "mute-orbit", name: "Mute Orbit (DumbCharades)", day: 3 },
  { id: 16, slug: "mind-audit-five-blind-fates", name: "Mind Audit/Five Blind Fates", day: 3 },
];

export function getFixedEventBySlug(slug: string): FixedEvent | undefined {
  return FIXED_EVENTS.find((event) => event.slug === slug);
}

export function getEventsByDay(day: EventDay): FixedEvent[] {
  return FIXED_EVENTS.filter((event) => event.day === day);
}
