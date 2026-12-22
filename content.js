// This file is the table of contents of the website.
// The home page, the menu and the section pages are all built from it.
//
// "folder" must match the name of the real folder exactly.
// Mind the commas: every { ... } block ends with one.

window.SITE = {
  name: "Jason",
  intro: "A place for things I want to show people.",

  sections: [
    {
      folder: "eth",
      title: "ETH related",
      description: "Things to do with ETH.",
      items: [
        // To add a page, copy the lines below, remove the // and fill them in:
        // {
        //   folder: "my-project",
        //   title: "My project",
        //   description: "One sentence about it.",
        //   date: "2026",
        // },
      ],
    },
    {
      folder: "miscellaneous",
      title: "Miscellaneous",
      description: "Everything that doesn't fit anywhere else.",
      items: [
        {
          folder: "dnd",
          title: "D&D characters",
          description: "Build a Dungeons & Dragons character with the 2024 rules and see the finished sheet.",
          date: "2026",
        },
      ],
    },
  ],
};
