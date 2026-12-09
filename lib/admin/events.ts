export interface FixedEvent {
  id: number;
  slug: string;
  name: string;
}

export const FIXED_EVENTS: FixedEvent[] = [
  { id: 1, slug: "dark-matter-mystery-moriarity-files", name: "Dark Matter Mystery/Moriarity Files (Detective Game)" },
  { id: 2, slug: "gaias-gauntlet-obstacle-run-trajectory", name: "Gaia's Gauntlet/Obstacle Run/ Trajectory" },
  { id: 3, slug: "ather-arena", name: "Ather Arena (Gaming event)" },
  { id: 4, slug: "num-syndicate", name: "Num Syndicate (Poker)" },
  { id: 5, slug: "electra-protocol", name: "Electra Protocol" },
  { id: 6, slug: "elemental-odyssey", name: "Elemental Odyssey" },
  { id: 7, slug: "model-united-planets", name: "Model United Planets" },
  { id: 8, slug: "hackpulse", name: "HackPulse" },
  { id: 9, slug: "signal-lost", name: "Signal Lost" },
  { id: 10, slug: "capture-the-flag", name: "Capture the Flag" },
  { id: 11, slug: "phoenix-payload", name: "Phoenix Payload (Ideathon)" },
  { id: 12, slug: "solaris-savant", name: "Solaris Savant (Astronomy Quiz)" },
  { id: 13, slug: "integration-bee", name: "Integration Bee" },
  { id: 14, slug: "zero-g-auction", name: "Zero-G Auction" },
  { id: 15, slug: "mute-orbit", name: "Mute Orbit (DumbCharades)" },
  { id: 16, slug: "observable-minds-five-blind-fates", name: "Observable minds/Five Blind Fates" },
];

export function getFixedEventBySlug(slug: string): FixedEvent | undefined {
  return FIXED_EVENTS.find((event) => event.slug === slug);
}
