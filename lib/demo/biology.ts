import type { DemoTopic } from "./types";

const s = (heading: string, paragraphs: string[], bullets: string[] = []) => ({ heading, paragraphs, bullets });

export const biology: DemoTopic = {
  key: "biology",
  title: "Photosynthesis",
  subject: "Biology",
  original: `Photosynthesis is the process by which plants, algae and some bacteria convert light energy into chemical energy stored in glucose. It takes place primarily in the chloroplasts, which contain the green pigment chlorophyll. Chlorophyll absorbs mainly red and blue light and reflects green light, which is why leaves appear green.

The process consists of two interconnected stages. In the light-dependent reactions, which occur in the thylakoid membranes, light energy is used to split water molecules, releasing oxygen as a by-product and producing the energy carriers ATP and NADPH. In the light-independent reactions, known as the Calvin cycle, which occur in the stroma, ATP and NADPH are utilised to fix carbon dioxide into sugar.

The overall reaction can be summarised as six molecules of carbon dioxide and six molecules of water, in the presence of light, producing one molecule of glucose and six molecules of oxygen. The rate of photosynthesis is limited by light intensity, carbon dioxide concentration and temperature.`,
  levels: {
    "very-simple": [
      s("Plants make food", ["Plants make their own food.", "This is called photosynthesis."], [
        "They take in light.",
        "They take in water.",
        "They take in carbon dioxide (a gas in the air).",
      ]),
      s("Where it happens", [
        "It happens inside tiny parts of the leaf. These parts are called chloroplasts.",
        "Chloroplasts hold a green colour called chlorophyll. It catches light. That is why leaves look green.",
      ]),
      s("Two steps", [], ["Step 1: light splits water. Oxygen comes out.", "Step 2: the plant uses carbon dioxide to build sugar."]),
      s("What makes it faster or slower", ["Three things matter."], [
        "How much light there is.",
        "How much carbon dioxide there is.",
        "How warm it is.",
      ]),
    ],
    simple: [
      s("What is photosynthesis?", [
        "Photosynthesis is how plants, algae and some bacteria make food. They turn light energy into energy stored in a sugar called glucose.",
      ]),
      s("Where it happens", [
        "It mostly happens in chloroplasts, small structures inside plant cells.",
        "Chloroplasts contain chlorophyll, a green pigment. It takes in mainly red and blue light. It bounces green light back, so leaves look green.",
      ]),
      s("Stage 1: light-dependent reactions", ["These happen in the thylakoid membranes. Light energy splits water."], [
        "Oxygen is released.",
        "ATP and NADPH are made. They carry energy to the next stage.",
      ]),
      s("Stage 2: the Calvin cycle", [
        "This happens in the stroma, the fluid around the thylakoids. It does not need light directly. The plant uses ATP and NADPH to turn carbon dioxide into sugar.",
      ]),
      s("The overall reaction", ["6 carbon dioxide + 6 water + light → 1 glucose + 6 oxygen"]),
      s("Limiting factors", ["The speed of photosynthesis can be limited by:"], ["light intensity", "carbon dioxide concentration", "temperature"]),
    ],
    standard: [
      s("Overview", [
        "Photosynthesis converts light energy into chemical energy stored in glucose. Plants, algae and some bacteria carry it out.",
        "In plants it takes place mainly in chloroplasts, which contain chlorophyll. Chlorophyll absorbs mostly red and blue light and reflects green.",
      ]),
      s("Light-dependent reactions", [
        "In the thylakoid membranes, light energy splits water. This releases oxygen as a by-product and produces the energy carriers ATP and NADPH.",
      ]),
      s("Calvin cycle (light-independent reactions)", ["In the stroma, ATP and NADPH are used to fix carbon dioxide into sugar."]),
      s("Equation and limits", [
        "Six molecules of carbon dioxide and six of water, with light, produce one molecule of glucose and six of oxygen. Light intensity, carbon dioxide concentration and temperature limit the rate.",
      ]),
    ],
  },
  explain: [
    s("Chlorophyll: the light catcher", ["Think of chlorophyll as a net that catches red and blue light. Green light slips past and reaches your eyes."], [
      "Example: a leaf under only green light photosynthesises much less.",
    ]),
    s("ATP and NADPH: charged batteries", ["Stage 1 charges two kinds of battery. Stage 2 spends them to build sugar."], [
      "Step 1: light charges ATP and NADPH.",
      "Step 2: the Calvin cycle uses that charge.",
      "Step 3: the empty carriers go back to be recharged.",
    ]),
    s("Carbon fixation", ["“Fixing” carbon means taking it from a gas in the air and locking it into a solid food molecule."], [
      "Example: most of the dry mass of a tree came from carbon dioxide.",
    ]),
    s("Limiting factor", ["The thing in shortest supply sets the speed, like the slowest person in a queue."], [
      "Example: on a bright winter day, cold can be the limit, not light.",
    ]),
  ],
  summary: [
    s("Summary", [
      "Plants use light to turn water and carbon dioxide into glucose, and release oxygen. It happens in chloroplasts, in two stages: light reactions make ATP and NADPH, then the Calvin cycle uses them to build sugar.",
    ]),
  ],
  keypoints: [
    s("Key points", [], [
      "Photosynthesis stores light energy in glucose.",
      "It happens mainly in chloroplasts, using chlorophyll.",
      "Light-dependent reactions: thylakoid membranes, water splits, oxygen released.",
      "Calvin cycle: stroma, carbon dioxide becomes sugar.",
      "Limits: light, carbon dioxide, temperature.",
    ]),
  ],
  notes: [
    s("Where", [], ["Chloroplast → thylakoid (light stage) and stroma (Calvin cycle)", "Pigment: chlorophyll (absorbs red and blue)"]),
    s("Stages", [], ["1. Water + light → oxygen + ATP + NADPH", "2. CO₂ + ATP + NADPH → sugar"]),
    s("Equation", [], ["6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂"]),
    s("Self-check", [], ["Where does the oxygen come from?", "Why does stage 2 depend on stage 1?"]),
  ],
  translations: {
    es: [
      s("¿Qué es la fotosíntesis?", [
        "La fotosíntesis es la forma en que las plantas, las algas y algunas bacterias producen alimento. Convierten la energía de la luz en energía guardada en un azúcar llamado glucosa.",
      ]),
      s("Dónde ocurre", [
        "Ocurre sobre todo en los cloroplastos, pequeñas estructuras dentro de las células vegetales. Contienen clorofila, un pigmento verde que absorbe principalmente la luz roja y azul y refleja la verde.",
      ]),
      s("Dos etapas", [], [
        "Etapa 1 (tilacoides): la luz rompe el agua, se libera oxígeno y se forman ATP y NADPH.",
        "Etapa 2, ciclo de Calvin (estroma): con ATP y NADPH el dióxido de carbono se convierte en azúcar.",
      ]),
      s("Reacción global", [
        "6 dióxido de carbono + 6 agua + luz → 1 glucosa + 6 oxígeno. La velocidad depende de la luz, del dióxido de carbono y de la temperatura.",
      ]),
    ],
    ru: [
      s("Что такое фотосинтез?", [
        "Фотосинтез — это способ, которым растения, водоросли и некоторые бактерии создают пищу. Они превращают энергию света в энергию, запасённую в сахаре глюкозе.",
      ]),
      s("Где это происходит", [
        "В основном в хлоропластах — маленьких структурах внутри клеток растения. В них есть хлорофилл, зелёный пигмент: он поглощает в основном красный и синий свет, а зелёный отражает.",
      ]),
      s("Два этапа", [], [
        "Этап 1 (тилакоиды): свет расщепляет воду, выделяется кислород, образуются АТФ и НАДФН.",
        "Этап 2, цикл Кальвина (строма): с помощью АТФ и НАДФН из углекислого газа получается сахар.",
      ]),
      s("Общая реакция", [
        "6 углекислого газа + 6 воды + свет → 1 глюкоза + 6 кислорода. Скорость зависит от света, углекислого газа и температуры.",
      ]),
    ],
  },
  keywords: ["photosynthesis", "chloroplasts", "chlorophyll", "glucose", "oxygen", "carbon dioxide", "Calvin cycle", "ATP"],
  definitions: [
    { term: "Chloroplast", meaning: "the part of a plant cell where photosynthesis happens" },
    { term: "Chlorophyll", meaning: "the green pigment that catches light" },
    { term: "Thylakoid", meaning: "a membrane disc inside the chloroplast where the light stage happens" },
    { term: "Stroma", meaning: "the fluid around the thylakoids where the Calvin cycle happens" },
    { term: "Glucose", meaning: "a sugar that stores energy" },
  ],
  quiz: [
    { id: "b1", type: "choice", prompt: "What do plants make during photosynthesis to store energy?", options: ["Glucose", "Nitrogen", "Salt", "Protein only"], answer: "Glucose", explanation: "Light energy ends up stored in the sugar glucose." },
    { id: "b2", type: "truefalse", prompt: "Plants release oxygen during photosynthesis.", options: ["True", "False"], answer: "True", explanation: "Oxygen is released when water is split." },
    { id: "b3", type: "choice", prompt: "Where does photosynthesis mostly happen?", options: ["Chloroplasts", "Nucleus", "Roots", "Cell wall"], answer: "Chloroplasts", explanation: "Chloroplasts hold chlorophyll, which catches light." },
    { id: "b4", type: "truefalse", prompt: "Leaves look green because chlorophyll absorbs green light.", options: ["True", "False"], answer: "False", explanation: "It is the opposite: green light is reflected, so we see it." },
    { id: "b5", type: "choice", prompt: "Where does the released oxygen come from?", options: ["Water", "Carbon dioxide", "Glucose", "Chlorophyll"], answer: "Water", explanation: "The light stage splits water molecules.", hard: true },
    { id: "b6", type: "short", prompt: "What is the name of the second stage?", options: [], answer: "Calvin cycle", accept: ["calvin", "light independent reactions"], explanation: "The Calvin cycle builds sugar in the stroma." },
    { id: "b7", type: "choice", prompt: "Which pair carries energy from stage 1 to stage 2?", options: ["ATP and NADPH", "DNA and RNA", "Oxygen and water", "Glucose and starch"], answer: "ATP and NADPH", explanation: "They are made in the light stage and spent in the Calvin cycle.", hard: true },
    { id: "b8", type: "short", prompt: "Name one thing that can limit the rate of photosynthesis.", options: [], answer: "light", accept: ["carbon dioxide", "co2", "temperature"], explanation: "Light intensity, carbon dioxide and temperature can all limit it.", hard: true },
  ],
  cards: [
    { id: "bc1", front: "What is photosynthesis?", back: "Using light energy to make glucose.", example: "A leaf in sunlight making sugar." },
    { id: "bc2", front: "What does chlorophyll do?", back: "It catches light, mainly red and blue." },
    { id: "bc3", front: "Where is the light stage?", back: "In the thylakoid membranes." },
    { id: "bc4", front: "Where is the Calvin cycle?", back: "In the stroma." },
    { id: "bc5", front: "What goes in?", back: "Carbon dioxide, water and light." },
    { id: "bc6", front: "What comes out?", back: "Glucose and oxygen." },
    { id: "bc7", front: "Three limiting factors?", back: "Light, carbon dioxide, temperature." },
  ],
  tutor: [
    { match: ["chlorophyll", "green", "leaf", "leaves", "colour", "color"], direct: "Chlorophyll is a green pigment that catches light. It absorbs mostly red and blue and reflects green, so your eyes see green.\n\nExample: it is like a net that catches every colour of ball except the green ones.", socratic: "Good question. When you see a leaf as green, is that the light it kept or the light it sent back to you?" },
    { match: ["oxygen", "water", "split"], direct: "The oxygen comes from water. In the light stage, light energy splits water molecules, and oxygen is released.", socratic: "Two raw materials go in: water and carbon dioxide. Which one is broken apart while light is being captured?" },
    { match: ["calvin", "sugar", "glucose", "stroma", "second", "stage"], direct: "The Calvin cycle happens in the stroma. It uses the ATP and NADPH from stage 1 to turn carbon dioxide into sugar. It does not use light directly.", socratic: "Stage 1 makes two energy carriers. What do you think stage 2 spends them on?" },
    { match: ["photosynthesis", "what", "explain", "plants", "food", "idea"], direct: "Photosynthesis is how plants make food from light. In: water, carbon dioxide, light. Out: glucose and oxygen.", socratic: "Plants do not eat like we do. Which three things do you think a leaf needs to make its own food?" },
  ],
};
