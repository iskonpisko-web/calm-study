import type { DemoTopic } from "./types";

const s = (heading: string, paragraphs: string[], bullets: string[] = []) => ({ heading, paragraphs, bullets });

export const history: DemoTopic = {
  key: "history",
  title: "The Silk Road",
  subject: "History",
  original: `The Silk Road was a network of overland and maritime trade routes connecting East Asia with the Mediterranean world. It flourished from about the second century BCE, when the Han dynasty expanded westward, until the fifteenth century CE. Goods seldom travelled the whole distance with one merchant; instead they passed through many intermediaries, in oasis cities such as Samarkand and Kashgar.

Chinese silk was highly prized in Rome, but the routes carried far more than silk. Paper, spices, glassware, horses and precious metals were exchanged. Ideas and religions, including Buddhism and later Islam, spread along the same paths, as did technologies such as papermaking. Diseases also travelled: the plague of the fourteenth century is thought to have moved along trade routes into Europe.

The decline of the overland routes is associated with the fragmentation of the Mongol Empire and the growth of sea trade, which offered European merchants a cheaper and more direct way to reach Asia.`,
  levels: {
    "very-simple": [
      s("Long trade roads", ["The Silk Road was not one road.", "It was many routes from China to Europe.", "People used them for about 1,600 years."]),
      s("Many traders", ["One trader did not usually go all the way.", "Goods passed from person to person, in towns like Samarkand."]),
      s("What moved", [], ["Things: silk, spices, paper, horses.", "Ideas: religions like Buddhism and Islam.", "Sickness: the plague."]),
      s("Why it ended", ["The big Mongol Empire broke apart.", "Ships became a cheaper way to trade."]),
    ],
    simple: [
      s("What was the Silk Road?", [
        "The Silk Road was a network of trade routes on land and sea. It joined East Asia with the lands around the Mediterranean Sea.",
        "It was busy from about 200 BCE to the 1400s.",
      ]),
      s("How trade worked", ["Goods usually changed hands many times. Traders met in oasis cities such as Samarkand and Kashgar."]),
      s("More than silk", ["Rome valued Chinese silk highly. Many other things travelled too:"], [
        "goods: paper, spices, glass, horses, precious metals",
        "beliefs: Buddhism and later Islam",
        "technology: how to make paper",
        "disease: historians think the plague of the 1300s spread along these routes",
      ]),
      s("Decline", ["The land routes became less important when the Mongol Empire broke up and sea trade grew."]),
    ],
    standard: [
      s("A network, not a road", ["The Silk Road linked East Asia and the Mediterranean by land and sea, flourishing from the second century BCE to the fifteenth century CE."]),
      s("Exchange", ["Goods passed through many intermediaries in cities such as Samarkand and Kashgar. Silk, paper, spices, glassware, horses and metals moved, along with Buddhism, Islam, papermaking and disease."]),
      s("Decline", ["The fragmentation of the Mongol Empire and cheaper, more direct sea routes reduced the importance of overland trade."]),
    ],
  },
  explain: [
    s("Intermediaries: the relay race", ["An intermediary is a middle person. Goods moved like a relay baton."], [
      "Step 1: a Chinese merchant sells silk in an oasis city.",
      "Step 2: a Central Asian merchant carries it further west.",
      "Step 3: it is sold again, often at a much higher price.",
    ]),
    s("Oasis city", ["A town near water in a dry area. Caravans rested and traded there."], ["Example: Samarkand, in today's Uzbekistan."]),
    s("Cultural diffusion", ["Ideas spreading from one people to another."], ["Example: papermaking moved west from China."]),
  ],
  summary: [
    s("Summary", [
      "For over 1,500 years, trade routes joined Asia and the Mediterranean. They moved goods, religions, technologies and disease. Land routes declined as the Mongol Empire broke up and sea trade grew.",
    ]),
  ],
  keypoints: [
    s("Key points", [], [
      "A network of land and sea routes.",
      "Roughly 200 BCE to the 1400s.",
      "Goods passed through many middle traders.",
      "Carried goods, religions, technology and disease.",
      "Declined with Mongol fragmentation and sea trade.",
    ]),
  ],
  notes: [
    s("When and where", [], ["c. 200 BCE – 1400s CE", "East Asia ↔ Mediterranean"]),
    s("Exchanged", [], ["Goods: silk, paper, spices, glass, horses", "Ideas: Buddhism, Islam, papermaking", "Disease: plague"]),
    s("Self-check", [], ["Why did goods get more expensive further west?", "Why did ships change trade?"]),
  ],
  translations: {
    es: [
      s("¿Qué fue la Ruta de la Seda?", ["Fue una red de rutas comerciales por tierra y mar que unía Asia oriental con el Mediterráneo, activa desde hacia el 200 a. C. hasta el siglo XV."]),
      s("Cómo se comerciaba", ["Las mercancías solían cambiar de manos muchas veces, en ciudades oasis como Samarcanda y Kashgar."]),
      s("Más que seda", [], [
        "Mercancías: papel, especias, vidrio, caballos, metales preciosos.",
        "Creencias: el budismo y más tarde el islam.",
        "Enfermedades: se cree que la peste del siglo XIV viajó por estas rutas.",
      ]),
      s("Declive", ["Las rutas terrestres perdieron importancia al fragmentarse el Imperio mongol y crecer el comercio marítimo."]),
    ],
    ru: [
      s("Что такое Шёлковый путь?", ["Это сеть торговых путей по суше и морю, соединявшая Восточную Азию со Средиземноморьем примерно с 200 г. до н. э. до XV века."]),
      s("Как шла торговля", ["Товары обычно много раз переходили из рук в руки в городах-оазисах, таких как Самарканд и Кашгар."]),
      s("Не только шёлк", [], [
        "Товары: бумага, пряности, стекло, лошади, драгоценные металлы.",
        "Религии: буддизм и позже ислам.",
        "Болезни: считается, что чума XIV века распространялась по этим путям.",
      ]),
      s("Упадок", ["Сухопутные пути потеряли значение после распада Монгольской империи и роста морской торговли."]),
    ],
  },
  keywords: ["Silk Road", "trade routes", "Han dynasty", "Samarkand", "Kashgar", "Buddhism", "Mongol Empire", "plague"],
  definitions: [
    { term: "Intermediary", meaning: "a person in the middle who buys from one and sells to another" },
    { term: "Oasis city", meaning: "a town with water in a dry region" },
    { term: "Maritime", meaning: "connected with the sea" },
    { term: "Fragmentation", meaning: "breaking into smaller parts" },
  ],
  quiz: [
    { id: "h1", type: "choice", prompt: "What was the Silk Road?", options: ["A network of trade routes", "One paved road", "A river", "A Roman law"], answer: "A network of trade routes", explanation: "There were many routes, on land and sea." },
    { id: "h2", type: "truefalse", prompt: "Only silk was traded on the Silk Road.", options: ["True", "False"], answer: "False", explanation: "Paper, spices, horses, ideas and more moved too." },
    { id: "h3", type: "choice", prompt: "Which city was an important stop?", options: ["Samarkand", "Sydney", "Lima", "Oslo"], answer: "Samarkand", explanation: "Samarkand was a famous oasis trading city." },
    { id: "h4", type: "truefalse", prompt: "Religions also spread along the routes.", options: ["True", "False"], answer: "True", explanation: "Buddhism and Islam both spread this way." },
    { id: "h5", type: "choice", prompt: "Why did goods pass through many hands?", options: ["Merchants usually covered only part of the route", "It was the law everywhere", "Silk is heavy", "Ships did the whole trip"], answer: "Merchants usually covered only part of the route", explanation: "Trade worked like a relay.", hard: true },
    { id: "h6", type: "short", prompt: "Which dynasty's westward expansion helped the routes flourish?", options: [], answer: "Han", explanation: "The Han dynasty, from about the 2nd century BCE." },
    { id: "h7", type: "choice", prompt: "What helped the land routes decline?", options: ["Growth of sea trade", "The invention of silk", "The rise of Rome", "A lack of horses"], answer: "Growth of sea trade", explanation: "Sea routes were cheaper and more direct.", hard: true },
    { id: "h8", type: "short", prompt: "Which disease is thought to have travelled into Europe along trade routes?", options: [], answer: "plague", accept: ["black death"], explanation: "The plague of the 14th century.", hard: true },
  ],
  cards: [
    { id: "hc1", front: "What did the Silk Road connect?", back: "East Asia and the Mediterranean world." },
    { id: "hc2", front: "When did it flourish?", back: "About 200 BCE to the 1400s." },
    { id: "hc3", front: "What is an intermediary?", back: "A middle trader.", example: "A merchant buying silk in Kashgar to sell further west." },
    { id: "hc4", front: "Name two ideas that spread.", back: "Buddhism and Islam (also papermaking)." },
    { id: "hc5", front: "Why did land routes decline?", back: "Mongol Empire broke up; sea trade grew." },
  ],
  tutor: [
    { match: ["decline", "end", "stop", "mongol", "sea", "ship"], direct: "Two changes mattered: the Mongol Empire broke apart, which made land travel harder, and sea routes became a cheaper, more direct way to Asia.", socratic: "Imagine you are a merchant. What would make you choose a ship over months with camels?" },
    { match: ["silk", "goods", "trade", "carried", "exchange", "traded"], direct: "Much more than silk: paper, spices, glassware, horses and precious metals. Religions, technology and disease moved too.", socratic: "Silk gave the routes their name. What else might a traveller carry without putting it in a bag?" },
    { match: ["samarkand", "city", "merchant", "intermediary", "hands"], direct: "Oasis cities like Samarkand were meeting points. Merchants usually covered one section, then sold to the next trader.", socratic: "If goods are sold five times on the way, what do you think happens to the price? Why?" },
    { match: ["silk road", "what", "explain", "road", "idea"], direct: "A web of trade routes, on land and sea, linking East Asia with the Mediterranean for over 1,500 years.", socratic: "The name says “road”. Why might historians say it was not really one road?" },
  ],
};
