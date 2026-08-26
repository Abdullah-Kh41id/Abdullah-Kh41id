export const ENEMY_SIGNS = [
  "Endless scrolling",
  "Comfort addiction",
  "Weak discipline",
  "Aimless entertainment",
  "A life without purpose",
  "A life without challenge",
  "A life without community",
  "A life without growth",
  "A life without responsibility",
];

export const PILLARS = [
  {
    name: "Mind",
    kicker: "Intellect",
    line: "Develop a mind that can be trusted with a hard problem.",
    skills: [
      "Learning",
      "Reading",
      "Writing",
      "Communication",
      "Strategy",
      "Critical thought",
      "Creativity",
      "Focus",
    ],
  },
  {
    name: "Body",
    kicker: "Strength",
    line: "Develop a body that can carry a serious life.",
    skills: [
      "Strength",
      "Endurance",
      "Combat",
      "Hiking",
      "Recovery",
      "Mobility",
      "Nutrition",
    ],
  },
  {
    name: "Spirit",
    kicker: "Character",
    line: "Develop character. Everything else is decoration without it.",
    skills: [
      "Faith",
      "Gratitude",
      "Service",
      "Reflection",
      "Purpose",
      "Integrity",
      "Self-control",
      "Responsibility",
    ],
  },
] as const;

export const JOURNEY = [
  {
    n: "01",
    title: "Reckoning",
    body: "A deep assessment. Who you are. Who you intend to become. What you avoid. What you owe.",
  },
  {
    n: "02",
    title: "Expedition",
    body: "A mission with daily quests that privilege real-world action over consumption.",
  },
  {
    n: "03",
    title: "Momentum",
    body: "Growth that is earned — learning, reflection, action, leadership, building, service. No coins. No theatre.",
  },
  {
    n: "04",
    title: "Brotherhood",
    body: "Matched by craft, ambition, and season of life. Wins, failures, and accountability in the open.",
  },
] as const;

export const VEHICLE = [
  {
    title: "Deep assessment",
    body: "Not a quiz. A reckoning: character, growth map, neglected pillar, first expedition.",
  },
  {
    title: "Expeditions",
    body: "Missions with proof of action. The mountain is not a metaphor only.",
  },
  {
    title: "Momentum",
    body: "Earned by the kind of work, not the length of a streak. Building and service weigh more than consumption.",
  },
  {
    title: "Brotherhoods",
    body: "Founders, developers, sales, students, martial artists, writers, builders. Company for the climb.",
  },
  {
    title: "AI Mentor",
    body: "Wise, calm, practical, honest. Never cheesy. Always returns you to responsibility.",
  },
  {
    title: "Council of Wisdom",
    body: "Bring a challenge. Hear how Franklin, Ibn Khaldun, Mandela, Jobs — and others — would approach it. Then act.",
  },
] as const;
