import { pending, type FestivalEvent } from "./event-types";

export const hackathon: FestivalEvent = {
  ...pending,
  id: "lumicode-24",
  name: "LUMICODE 24",
  category: "Hackathon",
  discipline: "The 24-hour innovation hackathon",
  date: "22–23 February 2027",
  audience: "tba",
  format: "Team size to be confirmed",
  aiPolicy: "AI tools are allowed.",
  summary: "Build a working solution to a real-world problem in a 24-hour online team hackathon.",
  details: [
    "Teams will tackle one of three problem statements across three domains. The organising team will release the domains, problem statements and submission deadline.",
    "Each domain has its own evaluation. Its top team advances to a common final, where the three finalists are ranked first, second and third overall.",
    "Projects will be submitted and demonstrated online. Team size and eligibility rules will be announced by the organisers.",
  ],
  judging: ["Innovation and understanding of the problem", "Technical implementation", "Practical usefulness and a working prototype", "Presentation and demonstration"],
};
