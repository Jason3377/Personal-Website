// This file is the table of contents of the website.
// The home page and the section pages are built from it.
//
// "folder" must match the name of the real folder exactly.
// Mind the commas: every { ... } block ends with one.

window.SITE = {
  name: "Jason",
  question: "Are you serious?",

  // Each section is one giant button on the home page.
  // "answer" and "topics" are the words on the button.
  // "colour" is "yes" or "no". The colours themselves are in assets/style.css.
  // "items" are the pages inside a section. Each one is shown as a round sphere.
  sections: [
    {
      folder: "serious",
      colour: "yes",
      answer: "Yes 🧐",
      topics: ["💼 work", "📚 study", "📋 genuine matters"],
      title: "Serious stuffs",
      description: "Work, study and more in all earnesty.",
      items: [
        // To add a page, copy the lines below, remove the // and fill them in:
        // {
        //   folder: "my-project",
        //   emoji: "🚀",
        //   title: "My project",
        //   description: "One sentence about it.",
        //   date: "2026",
        // },
        {
          folder: "pvk-am",
          emoji: "🪐",
          title: "PVK Classical Mechanics",
          description: "Exam Prep Course script",
          date: "2026",
        },
        {
          folder: "ta-complex-analysis",
          emoji: "💸",
          title: "TA Complex Analysis",
          description: "Exercise class notes",
          date: "2026",
        },
        {
          folder: "ta-linear-algebra",
          emoji: "📐",
          title: "TA Linear Algebra",
          description: "Exercise class notes",
          date: "2025 – 2026",
        },
      ],
    },
    {
      folder: "fun",
      colour: "no",
      answer: "No 😎",
      topics: ["🎮 play", "✈️ travel", "🎉 fun stuffs"],
      title: "Fun stuffs",
      description: "Play, travel and everything else that is fun.",
      items: [
        {
          folder: "dnd",
          emoji: "🐉",
          title: "D&D characters",
          description: "Dungeons & Dragons character manager.",
          date: "2026",
        },
      ],
    },
  ],
};
