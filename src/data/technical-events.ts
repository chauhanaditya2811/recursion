import { mainFest, pair, solo, squad, type FestivalEvent } from "./event-types";

const base = { ...mainFest, category: "Technical", aiPolicy: "AI tools are restricted." } as const;
const combined = "UG and PG compete together";
const separate = "Separate UG and PG categories";

export const technicalEvents: FestivalEvent[] = [
  {
    ...base, ...solo, id: "dead-and-escape", name: "Dead and Escape", discipline: "Backtracking challenge",
    summary: "Find a path through timed logic and coding problems using backtracking.",
    divisions: separate,
    details: ["Explore possible solutions, backtrack when you reach a dead end and write an algorithm that reaches the correct answer."],
    judging: ["Correctness and logical approach", "Time complexity", "Problem-solving skill and completion time"],
  },
  {
    ...base, ...pair, id: "prompt-craft", name: "Prompt Craft", discipline: "Prompt engineering",
    summary: "Work with a partner to get the most useful response from an AI model in five prompts.",
    divisions: combined, aiPolicy: "AI is allowed. Use up to five prompts per challenge. Additional prompts incur a points deduction.",
    details: ["Interpret the given task, craft your prompts and refine the output together. Each challenge has its own five-prompt allowance."],
    judging: ["Creativity and clarity of prompts", "Accuracy and quality of output", "Efficient use of the prompt allowance"],
  },
  {
    ...base, ...solo, id: "stock-overflow-trivia", name: "Stock Overflow Trivia", discipline: "Technical quiz",
    summary: "Race the clock in a quiz spanning networks, databases, algorithms and software engineering.",
    divisions: separate,
    details: ["Prepare for questions on networking, DBMS, internet and web technology, cybersecurity, data structures and algorithms, object-oriented programming and software engineering."],
    judging: ["Accuracy", "Answer speed", "Tie-breaker performance"],
  },
  {
    ...base, ...squad, id: "cyber-siege", name: "Cyber Siege", discipline: "Cybersecurity",
    summary: "Team up to assess a controlled website and explain the security issues you find.",
    divisions: combined,
    details: ["Teams work only within the environment provided by the organisers. The competition rewards responsible conduct and a clear understanding of how to protect websites."],
    judging: ["Challenges completed and issues correctly identified", "Technical approach and completion time", "Responsible conduct"],
  },
  {
    ...base, ...solo, id: "pixel-nova", name: "Pixel Nova", discipline: "UI/UX design",
    summary: "Turn a design brief into an interface that people can understand and use.",
    divisions: combined, aiPolicy: "AI tools are allowed.",
    details: ["Design a digital interface for the supplied theme or problem statement. Figma or another permitted design tool may be used. Present your finished design to the judges."],
    judging: ["Originality and visual presentation", "Navigation and usability", "Clarity of the final presentation"],
  },
  {
    ...base, ...solo, id: "c-fault-and-salvage", name: "C Fault and Salvage", discipline: "Coding and debugging",
    summary: "Read broken programs, trace the errors and restore the expected output before time runs out.",
    divisions: combined,
    details: ["Participants receive programs containing bugs. Identify the cause, correct the code and demonstrate that it produces the expected result."],
    judging: ["Correct diagnosis and working fixes", "Logical understanding", "Time taken"],
  },
  {
    ...base, ...pair, id: "edge-nova-innovation", name: "Edge Nova Innovation", discipline: "Internet of Things",
    summary: "Build a working smart-device prototype with the hardware provided. Designed for non-technical participants.",
    divisions: "One combined category, intended for non-technical participants",
    details: ["Work in pairs with an IoT chipset or other supplied components. Demonstrate a simple solution such as a sensing device, a basic connection or an automated task."],
    judging: ["Working model and practical application", "Creativity and teamwork", "Project explanation"],
  },
];
