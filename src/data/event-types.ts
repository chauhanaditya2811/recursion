export const eventCategories = ["Technical", "Non-technical", "Hackathon", "Sports", "Internal"] as const;
export type EventCategory = (typeof eventCategories)[number];

export type FestivalEvent = {
  id: string;
  name: string;
  category: EventCategory;
  discipline: string;
  summary: string;
  format: string;
  minTeamSize: number | null;
  maxTeamSize: number | null;
  audience: "external" | "internal" | "tba";
  date: string;
  aiPolicy?: string;
  divisions?: string;
  rounds?: string;
  details: string[];
  judging?: string[];
};

export const solo = { format: "Individual", minTeamSize: 1, maxTeamSize: 1 };
export const pair = { format: "Team of 2", minTeamSize: 2, maxTeamSize: 2 };
export const squad = { format: "Team of 2–4", minTeamSize: 2, maxTeamSize: 4 };
export const pending = { format: "To be confirmed", minTeamSize: null, maxTeamSize: null };
export const mainFest = { audience: "external", date: "26–27 February 2027" } as const;
