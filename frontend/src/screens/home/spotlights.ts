import { getEventById } from '@recursion/backend/domain/events';
import type { FestivalEvent } from '@recursion/backend/domain/data/event-types';

const coverArt = {
  'lumicode-24': 'recursive',
  'pixel-nova': 'ribbon',
  'the-hidden-node': 'maze',
  'prompt-craft': 'recursive',
  'dead-and-escape': 'maze',
  'lunova-arena': 'recursive',
  'reel-craft-studio': 'ribbon',
} as const;

type SpotlightEvent = Pick<FestivalEvent, 'id' | 'name' | 'category' | 'discipline' | 'format'> & { cover: string };
export type SpotlightGroup = { label: string; events: SpotlightEvent[] };

function spotlight(id: keyof typeof coverArt): SpotlightEvent {
  const event = getEventById(id);
  if (!event) throw new Error(`Unknown spotlight event: ${id}`);
  const { name, category, discipline, format } = event;
  return { id, name, category, discipline, format, cover: `/art/${coverArt[id]}.webp` };
}

export const spotlights: SpotlightGroup[] = [
  { label: 'Featured', events: [spotlight('lumicode-24'), spotlight('pixel-nova'), spotlight('the-hidden-node')] },
  { label: 'Technical', events: [spotlight('prompt-craft'), spotlight('pixel-nova'), spotlight('dead-and-escape')] },
  { label: 'Non-technical', events: [spotlight('the-hidden-node'), spotlight('lunova-arena'), spotlight('reel-craft-studio')] },
];
