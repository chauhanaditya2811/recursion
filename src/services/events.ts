import { campusEvents } from "../data/campus-events";
import { eventCategories, type EventCategory, type FestivalEvent } from "../data/event-types";
import { hackathon } from "../data/hackathon";
import { nonTechnicalEvents } from "../data/non-technical-events";
import { technicalEvents } from "../data/technical-events";

export { eventCategories };
export type { EventCategory, FestivalEvent };

const events = [...technicalEvents, ...nonTechnicalEvents, hackathon, ...campusEvents];

export function getEvents(): FestivalEvent[] {
  return events;
}

export function getEventById(id: string) {
  return events.find((event) => event.id === id);
}

export function findEvents(category: EventCategory | "All", search: string) {
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return events.filter((event) => {
    if (category !== "All" && event.category !== category) return false;
    const text = [event.name, event.category, event.discipline, event.format, event.summary].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export function describeAudience(event: FestivalEvent) {
  if (event.audience === "external") return "Students from outside institutions and colleges";
  if (event.audience === "internal") return "Pondicherry University students only";
  return "Eligibility to be announced";
}
