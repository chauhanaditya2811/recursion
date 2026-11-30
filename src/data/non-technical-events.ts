import { mainFest, pair, pending, solo, squad, type FestivalEvent } from "./event-types";

const base = { ...mainFest, category: "Non-technical" } as const;

export const nonTechnicalEvents: FestivalEvent[] = [
  {
    ...base, ...squad, id: "the-hidden-node", name: "The Hidden Node", discipline: "Treasure hunt",
    summary: "Follow clues and solve puzzles as a team to reach the final destination.",
    rounds: "Two rounds",
    details: ["Solve the preliminary clues to qualify for the final. Finalists take on a more demanding trail, with the fastest team to complete the last challenge winning."],
  },
  {
    ...base, ...pair, id: "reel-craft-studio", name: "Reel Craft Studio", discipline: "Advertisement making",
    summary: "Create an original advertisement for a fest sponsor and present it on campus.",
    divisions: "One combined category",
    details: ["Registered teams will receive their sponsor brief in advance. Prepare your advertisement before arriving at the university. Organisers will confirm the video or reel format."],
    judging: ["Creativity and originality", "Quality of the advertisement and brand representation", "Presentation and audience engagement"],
  },
  {
    ...base, ...squad, id: "lunova-arena", name: "Lunova Arena", discipline: "Esports",
    summary: "Compete in a multiplayer gaming tournament where strategy and coordination count.",
    divisions: "One combined category",
    details: ["The game and whether teams will play online or offline will be announced by the organisers."],
    judging: ["Match results and performance", "Team coordination and strategy", "Fair play"],
  },
  {
    ...base, ...pair, id: "scene-decode", name: "Scene Decode", discipline: "Guess the movie",
    summary: "Identify films from stills, dialogue and sound clips with a teammate.",
    rounds: "Two rounds",
    details: ["The opening round uses basic film clues. Shortlisted pairs face harder clues in the final, where the highest score wins."],
  },
  {
    ...base, ...squad, id: "black-box-null-pointer", name: "Black Box Null Pointer", discipline: "Surprise challenge",
    summary: "Face a set of surprise tasks that put your creativity and teamwork to the test.",
    rounds: "Two rounds",
    details: ["Teams discover the first tasks at the venue. Shortlisted teams go on to an advanced final challenge. Detailed rules will be shared on site."],
  },
  {
    ...base, ...pending, id: "overdrive-circuit", name: "Overdrive Circuit", discipline: "RC car racing",
    summary: "Steer a remote-controlled car around a timed track while avoiding obstacles and penalties.",
    rounds: "One round",
    details: ["The participation format is still to be confirmed. The aim is to complete the course in the shortest time while staying in control."],
    judging: ["Completion time and track performance", "Vehicle control", "Track penalties"],
  },
  {
    ...base, ...solo, id: "nova-script-synopsis", name: "Nova Script Synopsis", discipline: "Poster presentation",
    summary: "Explain a research idea or an original concept through a visual poster and a presentation.",
    divisions: "UG and PG compete together",
    details: ["Prepare a poster on a relevant topic and guide the judges through its content."],
    judging: ["Content, originality and relevance", "Creativity and presentation", "Clarity of explanation"],
  },
  {
    ...base, ...solo, id: "canvas-of-code", name: "Canvas of Code", discipline: "Paper presentation",
    summary: "Present a research paper and discuss your ideas with a panel of judges.",
    divisions: "UG and PG compete together",
    details: ["Prepare a paper on a relevant idea, innovation or solution. Present it to the panel and answer questions on your work."],
    judging: ["Originality and depth of research", "Presentation skills", "Responses to questions"],
  },
];
