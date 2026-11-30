import { pair, pending, solo, type FestivalEvent } from "./event-types";

const sports = { ...pending, category: "Sports", audience: "internal" } as const;
const internal = { ...pending, category: "Internal", audience: "internal", date: "To be announced" } as const;

const badminton = {
  ...sports,
  discipline: "Badminton",
  date: "19–20 February 2027",
  details: ["The sports committee will announce fixtures, match format and scoring rules."],
};
const football = {
  ...sports,
  discipline: "Football",
  format: "Team competition",
  date: "24 & 26 February 2027",
  details: ["Night matches are proposed for both match dates. Team roster limits and fixtures are to be announced."],
};

export const campusEvents: FestivalEvent[] = [
  {
    ...badminton, ...solo, id: "badminton-mens-singles", name: "Men’s Badminton Singles",
    summary: "Compete individually in the university’s men’s singles tournament.",
  },
  {
    ...badminton, ...pair, id: "badminton-mens-doubles", name: "Men’s Badminton Doubles",
    summary: "Play in a pair of two male students in the university doubles competition.",
  },
  {
    ...badminton, ...pair, id: "badminton-mixed-doubles", name: "Mixed Badminton Doubles",
    summary: "One male and one female player team up for the university’s mixed doubles tournament.",
  },
  {
    ...badminton, ...solo, id: "badminton-womens-singles", name: "Women’s Badminton Singles",
    summary: "Enter the university women’s singles draw and compete as an individual.",
  },
  {
    ...sports, id: "mens-cricket", name: "Men’s Cricket", discipline: "Cricket", format: "Team competition",
    date: "20–21 February 2027",
    summary: "A university cricket tournament with 16 teams expected.",
    details: ["The sports committee will announce match duration, final rules and fixtures."],
  },
  {
    ...football, id: "mens-football", name: "Men’s Football",
    summary: "The men’s university football tournament is expected to bring together 16 teams for night matches.",
  },
  {
    ...football, id: "womens-football", name: "Women’s Football",
    summary: "Eight teams are expected in the women’s university football tournament under the lights.",
  },
  {
    ...internal, id: "internal-hackathon", name: "Internal Hackathon", discipline: "Campus hackathon",
    summary: "Develop a technical solution to an assigned problem in the host institution’s hackathon.",
    details: ["Organisers will confirm whether students enter individually or in teams."],
  },
  {
    ...internal, id: "coding-and-decoding", name: "Coding and Decoding", discipline: "Logical reasoning",
    summary: "Identify patterns and solve coding and decoding puzzles against the clock.",
    details: ["Tasks will test logical reasoning, pattern recognition and analytical thinking."],
  },
  {
    ...internal, id: "internal-backtracking", name: "Internal Backtracking Challenge", discipline: "Algorithms",
    summary: "Use backtracking to solve logic and programming problems in a university-only challenge.",
    details: ["Participants will work through a series of questions and identify the correct solution or output."],
  },
  {
    ...internal, id: "internal-treasure-hunt", name: "Non-Technical Treasure Hunt", discipline: "Treasure hunt", format: "Team size to be confirmed",
    summary: "Follow clues and complete team activities in the internal treasure hunt.",
    details: ["Observation, communication and teamwork help teams find the final destination."],
  },
  {
    ...internal, ...solo, id: "slow-cycle-race", name: "Slow Cycle Race", discipline: "Cycling",
    summary: "Balance on two wheels and cross the finish line last without putting your feet down.",
    details: ["Riders follow a marked track and try to ride as slowly as possible while maintaining balance and following the rules."],
  },
];
