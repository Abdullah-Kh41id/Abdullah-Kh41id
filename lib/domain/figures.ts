import type { Figure } from "@/lib/domain/types";

export const FIGURES: Figure[] = [
  {
    slug: "salahuddin",
    name: "Salahuddin",
    era: "12th century · Levant",
    epithet: "Mercy under command",
    pillars: ["spirit", "mind"],
    biography:
      "Salahuddin Yusuf ibn Ayyub unified a fractured region and recovered Jerusalem in 1187. Western memory often reduces him to a courteous opponent of the Crusades. The useful lesson is sterner: he combined military seriousness with a public standard of clemency, and he accepted the loneliness of command without theatrical cruelty. He was not a saint in a storybook. He was a leader who understood that victory without character becomes occupation.",
    principles: [
      { title: "Power is a trust", body: "Authority that exists only to enlarge the self eventually eats the campaign." },
      { title: "Clemency is a strategy", body: "Mercy after strength is not weakness. It is how a leader makes tomorrow possible." },
      { title: "Unity before glory", body: "He spent years aligning rivals. Spectacle is cheaper than coalition, and worth less." },
    ],
    lessons: [
      "Treat opponents as human without pretending the conflict is a game.",
      "Do the unglamorous work of holding a coalition together.",
      "Let your restraint be as deliberate as your force.",
    ],
    mistakes: [
      "Overextension and the constant strain of holding together jealous allies.",
      "The cost of war on ordinary people, which no courtesy at the top fully repairs.",
    ],
    challenges: [
      "Leading people who do not fully trust each other.",
      "Winning without becoming the kind of man the war wants you to be.",
    ],
    framework: {
      title: "Command with a conscience",
      steps: [
        "Name the objective in moral language, not only tactical language.",
        "Win the necessary fight. Do not perform mercy as a substitute for competence.",
        "After the win, choose the smallest humiliation that still secures the peace.",
        "Share credit; keep the blame that belongs to the person in charge.",
      ],
    },
    extractPrompt: "Where in your life do you confuse harshness with strength?",
  },
  {
    slug: "muhammad-al-fatih",
    name: "Muhammad Al-Fatih",
    era: "15th century · Ottoman Empire",
    epithet: "Preparation meeting destiny",
    pillars: ["mind", "body", "spirit"],
    biography:
      "Mehmed II took Constantinople in 1453 at twenty-one. The legend is the walls and the ships over land. The quieter fact is a childhood of languages, law, engineering, and a standard of personal toughness. Destiny, in his story, looks a great deal like preparation that did not wait for permission from older men.",
    principles: [
      { title: "Train for the specific mountain", body: "He did not 'work on himself' in the abstract. He studied the walls, the water, the guns." },
      { title: "Youth is not an excuse", body: "Age can be a credential for caution. It is not a veto on seriousness." },
      { title: "Logistics is character", body: "Moving ships over land is a parable: if the obvious path is closed, build another." },
    ],
    lessons: [
      "Preparation is how faith becomes a plan.",
      "Surround yourself with people who can do the work, not people who enjoy the story.",
      "A young person with a completed craft is more dangerous than an old person with opinions.",
    ],
    mistakes: [
      "Conquest that does not know when to stop becomes appetite.",
      "The human cost of sieges is not cancelled by later magnificence.",
    ],
    challenges: [
      "Being taken seriously before your hair is grey.",
      "Holding a vision long enough for the engineering to catch up.",
    ],
    framework: {
      title: "The siege method",
      steps: [
        "Define the city: the one outcome that would change the map.",
        "Study the walls until you can draw them from memory.",
        "Build the unusual tool the problem requires.",
        "Accept that the first obvious assault will fail. Plan the second and third.",
      ],
    },
    extractPrompt: "What 'wall' have you decided is permanent without studying it?",
  },
  {
    slug: "ibn-khaldun",
    name: "Ibn Khaldun",
    era: "14th century · Maghreb & Cairo",
    epithet: "The pattern beneath events",
    pillars: ["mind", "spirit"],
    biography:
      "Ibn Khaldun wrote the Muqaddimah after a life of politics, exile, and grief. He looked at dynasties the way a physician looks at a fever: as a cycle with causes. Group solidarity ('asabiyyah), luxury, decay. He is useful not as a mascot for 'thinking' but as a warning: if you cannot see the pattern, you will be used by it.",
    principles: [
      { title: "History has a physiology", body: "Events are not a string of personalities. They are structures under stress." },
      { title: "Solidarity is a resource that can be spent", body: "Hard groups become soft. Soft groups are replaced. This is not cynicism. It is hygiene." },
      { title: "Luxury is a leading indicator", body: "Comfort is not the goal of a civilization. It is often the beginning of the end of one." },
    ],
    lessons: [
      "Study causes, not vibes.",
      "Protect the hard virtues that made you able to win, especially after you win.",
      "Write it down. A mind that only speaks is a mind that forgets.",
    ],
    mistakes: [
      "A life entangled in court intrigue — brilliance does not exempt you from politics.",
      "The temptation to treat people as illustrations of a theory.",
    ],
    challenges: [
      "Seeing decay in your own house, not only in other people's empires.",
      "Keeping intellectual honesty when it is expensive.",
    ],
    framework: {
      title: "Read the cycle",
      steps: [
        "Name the group whose solidarity you depend on.",
        "Ask what hardship originally bound them.",
        "Locate the luxuries now dissolving that bond.",
        "Restore one shared difficulty that is chosen, not suffered.",
      ],
    },
    extractPrompt: "Where has comfort begun to dissolve the discipline that built your life?",
  },
  {
    slug: "ibn-sina",
    name: "Ibn Sina",
    era: "10th–11th century · Persia",
    epithet: "The whole mind at work",
    pillars: ["mind", "body"],
    biography:
      "Avicenna wrote on medicine, philosophy, and the soul while serving as a physician and administrator. The Canon of Medicine travelled for centuries. The lesson is not 'be a genius.' It is that a serious intellect refuses the modern split between healing the body and thinking about the good. He worked. He wrote. He treated. Scholarship that never touches a wound is incomplete.",
    principles: [
      { title: "Knowledge is for use", body: "He did not collect ideas as ornaments. He used them on living people." },
      { title: "Range with a spine", body: "Many fields, one standard: can this be made true in practice?" },
      { title: "The body is not beneath the mind", body: "A physician-philosopher does not sneer at sleep, diet, or fever." },
    ],
    lessons: [
      "Learn deeply enough to be responsible for outcomes.",
      "Write to clarify, not to impress.",
      "Keep the body in the same sentence as the intellect.",
    ],
    mistakes: [
      "Court life and overwork — brilliance that does not rest still dies.",
      "Systems of thought can become cages if they stop meeting the patient in front of you.",
    ],
    challenges: [
      "Holding several demanding crafts without becoming a dilettante.",
      "Serving power without selling the work.",
    ],
    framework: {
      title: "Diagnose, then treat",
      steps: [
        "Observe before you theorise.",
        "Name the disease in plain language.",
        "Intervene at the smallest effective point.",
        "Record what happened so the next mind does not start from zero.",
      ],
    },
    extractPrompt: "What knowledge are you collecting that you have not yet put in contact with a real problem?",
  },
  {
    slug: "leonardo-da-vinci",
    name: "Leonardo da Vinci",
    era: "15th–16th century · Italy",
    epithet: "Attention as a way of life",
    pillars: ["mind", "body"],
    biography:
      "Leonardo's notebooks are more important than the myth of the isolated genius. He looked. He drew the water, the wing, the corpse, the machine. Many projects remained unfinished. That is part of the teaching: a mind this alive can drown in possibility. The task is not to become Leonardo. It is to recover his quality of attention, then add the finish he often lacked.",
    principles: [
      { title: "See before you opine", body: "Drawing was his method of thinking. Most of us talk before we have seen." },
      { title: "Connect distant crafts", body: "Anatomy informed painting. Hydraulics informed imagination. Silos are a modern disease." },
      { title: "Unfinished work is a warning", body: "Curiosity without completion is a beautiful stall.", },
    ],
    lessons: [
      "Carry a notebook. The world is the curriculum.",
      "Study the structure of things, not only their surface.",
      "Pair wonder with a deadline.",
    ],
    mistakes: [
      "Patrons waiting. Ideas outrunning delivery.",
      "A restlessness that can look like depth while it avoids the last 10%.",
    ],
    challenges: [
      "Finishing in a culture that rewards starting.",
      "Keeping wonder after you have become competent.",
    ],
    framework: {
      title: "Look, connect, complete",
      steps: [
        "Spend an hour observing one object or problem without proposing a solution.",
        "Ask what other field already solved a rhyme of this problem.",
        "Make a small, finished artefact by a real date.",
        "Only then allow the next curiosity.",
      ],
    },
    extractPrompt: "What have you started from love of beginning rather than love of the thing itself?",
  },
  {
    slug: "benjamin-franklin",
    name: "Benjamin Franklin",
    era: "18th century · Philadelphia & the Atlantic",
    epithet: "Character as a daily craft",
    pillars: ["mind", "spirit"],
    biography:
      "Franklin made himself from a printer's apprentice into a scientist, diplomat, and founder. His autobiography is not a monument. It is a workshop manual: a thirteen-week virtue cycle, a suspicion of unearned dignity, and a talent for useful institutions (libraries, fire brigades, post). He is easy to sentimentalise. He is more useful as a man who treated the self as a project that still had to serve the city.",
    principles: [
      { title: "Virtues are practiced, not announced", body: "He tracked them. That is embarrassing, and that is why it works." },
      { title: "Usefulness is a moral category", body: "Wit that does not build a library is still just wit." },
    ],
    lessons: [
      "Design a personal operating system and actually run it.",
      "Industry and frugality are not small-minded. They are how freedom is funded.",
      "Improve the commons, not only the brand.",
    ],
    mistakes: [
      "A talent for self-presentation that can slide into calculation.",
      "Family costs that a public life does not automatically justify.",
    ],
    challenges: [
      "Becoming formidable without becoming a performance of virtue.",
      "Staying curious after success.",
    ],
    framework: {
      title: "The weekly virtue",
      steps: [
        "Choose one virtue for seven days. Only one.",
        "Define it as a behaviour you can fail at before noon.",
        "Mark the failures without drama.",
        "Review on Sunday. Keep, adjust, or pick the next weak point.",
      ],
    },
    extractPrompt: "Which virtue would collapse if nobody were watching?",
  },
  {
    slug: "abraham-lincoln",
    name: "Abraham Lincoln",
    era: "19th century · United States",
    epithet: "Moral clarity under load",
    pillars: ["spirit", "mind"],
    biography:
      "Lincoln held a country through its worst argument with itself. He was depressive, funny, legally precise, and willing to wait longer than the zealous wanted — then to act harder than the cautious wanted. His speeches still work because they refuse cheap hatred. The man is not a mascot for 'being nice.' He is a study in carrying grief without putting down the work.",
    principles: [
      { title: "Language is a form of government", body: "He wrote until the sentence could bear the weight of the dead." },
      { title: "Firmness without malice", body: "You can oppose a wrong without needing to enjoy the humiliation of the wrongdoer." },
      { title: "Time is a tool", body: "He delayed when delay saved the coalition, and struck when striking saved the principle." },
    ],
    lessons: [
      "Do not outsource your moral vocabulary to the loudest faction.",
      "Melancholy is not a disqualification if duty is still done.",
      "Tell the truth in public in a way that can still bind people together afterwards.",
    ],
    mistakes: [
      "Generals and policies that failed while he searched for the right instrument.",
      "The terrible arithmetic of war, which no later marble can make clean.",
    ],
    challenges: [
      "Leading people who would rather be right than united.",
      "Holding a principle when both sides call you traitor.",
    ],
    framework: {
      title: "Write it until it is just",
      steps: [
        "State the conflict without flattering your own side.",
        "Name the principle that would still be true if you lost.",
        "Wait until action and language match.",
        "Act, then refuse the extra cruelty that victory makes available.",
      ],
    },
    extractPrompt: "Where are you using sharpness as a substitute for justice?",
  },
  {
    slug: "nelson-mandela",
    name: "Nelson Mandela",
    era: "20th century · South Africa",
    epithet: "Long obedience in the same direction",
    pillars: ["spirit", "mind"],
    biography:
      "Mandela's life is often flattened into a smile and a rugby jersey. The years on Robben Island are the core: a man who could have been destroyed by bitterness and was not. He negotiated with people who had caged him. Reconciliation was not a mood. It was a political technology for a country that still had to live with itself. That does not make him gentle. It makes him strategic at the level of the soul.",
    principles: [
      { title: "The long game is a moral stance", body: "If your timeline is a news cycle, your enemy only has to wait." },
      { title: "Dignity is non-negotiable", body: "He kept his own, and demanded it for others, including opponents." },
      { title: "Forgiveness can be a form of power", body: "Not amnesia. A decision about what you will not let colonise you." },
    ],
    lessons: [
      "Discipline the inner life as carefully as the campaign.",
      "Talk to people you would rather defeat.",
      "Freedom that begins as revenge usually ends as a new prison.",
    ],
    mistakes: [
      "No life of this scale is free of compromises that later generations will argue over.",
      "Myth-making around a leader can delay the ordinary work of institutions.",
    ],
    challenges: [
      "Staying human in a system designed to unmake you.",
      "Choosing a future with your enemies still in it.",
    ],
    framework: {
      title: "Endure, then include",
      steps: [
        "Survive without surrendering the inner standard.",
        "Study the opponent until you can describe their fear accurately.",
        "Open a channel before you need it.",
        "Build a settlement that the next generation can inhabit.",
      ],
    },
    extractPrompt: "What bitterness are you rehearsing that is quietly running your strategy?",
  },
  {
    slug: "steve-jobs",
    name: "Steve Jobs",
    era: "20th–21st century · California",
    epithet: "Taste as a form of courage",
    pillars: ["mind", "spirit"],
    biography:
      "Jobs is over-quoted and under-understood. The useful Jobs is not the black turtleneck. It is the man who treated products as moral objects: they should respect the person's time and intelligence. He was often brutal. That is not a model. The model is an intolerance for the cynical and the shoddy, and a willingness to start again when the thing was not itself yet. Subtract the cruelty. Keep the standard.",
    principles: [
      { title: "The intersection of craft and meaning", body: "Technology without liberal arts is a gadget. Arts without technology is a mood board." },
      { title: "Say no to a thousand things", body: "Focus is not finding what to do. It is killing what almost deserves to live." },
      { title: "The customer is not a focus group", body: "People cannot always name the thing that will feel inevitable later." },
    ],
    lessons: [
      "Taste is trained. Expose yourself to the best work in any field.",
      "Simplicity is the residue of hard choices, not a visual style.",
      "Ship. Then raise the standard on the next loop.",
    ],
    mistakes: [
      "People treated as instruments. A standard that humiliates is a broken standard.",
      "Reality distortion that can become self-deception.",
    ],
    challenges: [
      "Holding an unreasonably high bar without becoming a tyrant.",
      "Beginning again after being thrown out of your own house.",
    ],
    framework: {
      title: "Reduce until it is true",
      steps: [
        "Write the purpose of the work in one sentence a tired person could understand.",
        "Remove anything that exists to impress other professionals.",
        "Make the essential path feel inevitable.",
        "Do not ship the almost. Do ship the finished small thing.",
      ],
    },
    extractPrompt: "What are you decorating because you have not yet made the hard cut?",
  },
  {
    slug: "jensen-huang",
    name: "Jensen Huang",
    era: "21st century · NVIDIA",
    epithet: "Suffering as a strategy",
    pillars: ["mind", "body"],
    biography:
      "Huang built NVIDIA through winters the market did not applaud. The leather jacket is costume. The substance is a long apprenticeship to a hard technical bet, a culture that talks plainly about pain, and an executive who still lives close to the work. He is a useful antidote to the founder as lifestyle brand: the job is to stay on the difficulty longer than is reasonable.",
    principles: [
      { title: "Stay in the pain", body: "If the problem is easy, someone else will eat it. Advantage lives where it hurts." },
      { title: "Explain it until a serious person can use it", body: "He teaches. Strategy that cannot be taught is still a private fog." },
      { title: "The company is a mission, not a mood", body: "Cycles turn. The work does not get to turn with them." },
    ],
    lessons: [
      "Choose a mountain that will still matter in a decade.",
      "Talk about difficulty without theatrical despair.",
      "Keep your hands on the craft even when you have a title.",
    ],
    mistakes: [
      "Bets that look obvious only in retrospect — many winters feel like error while you are in them.",
      "Intensity that can become a culture of exhaustion if it is not metabolised.",
    ],
    challenges: [
      "Holding a technical vision through years of being early.",
      "Scaling a standard without diluting it.",
    ],
    framework: {
      title: "Pick the hard hill",
      steps: [
        "Name the problem that will still be expensive in ten years.",
        "List why a reasonable person would quit.",
        "Design a pace you can sustain through that list.",
        "Teach the strategy weekly so it cannot hide as charisma.",
      ],
    },
    extractPrompt: "Which difficulty did you abandon because it stopped being fashionable?",
  },
  {
    slug: "elon-musk",
    name: "Elon Musk",
    era: "21st century · engineering companies",
    epithet: "Physics before narrative",
    pillars: ["mind", "body"],
    biography:
      "Musk is a Rorschach test. Ignore the feed. The extractable method is first-principles decomposition, an appetite for operational pain, and a willingness to look foolish on the way to a working machine. Much of the public persona is a warning, not a map. The factories and the rockets are the curriculum: delete parts, question requirements, go to the production line. Do not import the chaos. Import the insistence that reality is the only investor that matters.",
    principles: [
      { title: "Start from the laws, not the analogy", body: "If the chain of reasoning begins with 'that's how it's done', you are already late." },
      { title: "The machine is the argument", body: "Slides are a tax. Hardware that works is the only complete sentence." },
      { title: "Delete before you optimise", body: "The best part is no part. The best process is no process." },
    ],
    lessons: [
      "Write requirements down, then attack them until only physics remains.",
      "Go to where the work is actually failing.",
      "Separate useful intensity from a life that sets itself on fire for the camera.",
    ],
    mistakes: [
      "Communication that treats attention as fuel can poison the work and the people.",
      "Speed without stewardship becomes wreckage.",
    ],
    challenges: [
      "Solving a physical problem that experts have declared closed.",
      "Keeping first principles when the crowd wants a story.",
    ],
    framework: {
      title: "First principles, then the floor",
      steps: [
        "State the goal as a physical or logical necessity, not a market category.",
        "List inherited requirements. Kill the ones that are only tradition.",
        "Stand where the bottleneck actually is.",
        "Iterate on the real object, not the narrative about the object.",
      ],
    },
    extractPrompt: "Which of your constraints are physics, and which are folklore?",
  },
];

export function getFigure(slug: string) {
  return FIGURES.find((figure) => figure.slug === slug) ?? null;
}

export const COUNCIL_DEFAULT_SLUGS = [
  "benjamin-franklin",
  "ibn-khaldun",
  "nelson-mandela",
  "steve-jobs",
] as const;
