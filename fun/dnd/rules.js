// The basic rules: abilities, species, skills and spell slots.
//
// The long lists (classes, backgrounds, feats, equipment, magic items, spells)
// are in the data folder. They are added to window.RULES as well, so everything
// can be used the same way, for example RULES.spells["Fireball"].
//
// Everything here comes from the System Reference Document 5.2.1, the part of
// the 2024 rules that may be republished (credit is at the bottom of the page).
// Don't paste in text from the Player's Handbook or D&D Beyond: this website is
// public and that text is not free to share.

window.RULES = {
  abilities: {
    str: "Strength",
    dex: "Dexterity",
    con: "Constitution",
    int: "Intelligence",
    wis: "Wisdom",
    cha: "Charisma",
  },

  alignments: [
    "Lawful Good", "Neutral Good", "Chaotic Good",
    "Lawful Neutral", "Neutral", "Chaotic Neutral",
    "Lawful Evil", "Neutral Evil", "Chaotic Evil",
  ],

  // "choice" is a decision that comes with the species. A choice can have its
  // own text, which is shown with the traits on the character sheet.
  species: {
    "Dragonborn": {
      sizes: ["Medium"],
      speed: 30,
      choice: {
        label: "Draconic Ancestry",
        options: {
          "Black (Acid)": "", "Blue (Lightning)": "", "Brass (Fire)": "", "Bronze (Lightning)": "", "Copper (Acid)": "",
          "Gold (Fire)": "", "Green (Poison)": "", "Red (Fire)": "", "Silver (Cold)": "", "White (Cold)": "",
        },
      },
      traits: {
        "Breath Weapon": "Replace one attack with a 15-foot Cone or a 30-foot Line of your ancestry's damage type. Dexterity save, DC 8 + Constitution modifier + Proficiency Bonus. 1d10 damage (2d10 at level 5, 3d10 at 11, 4d10 at 17), half on a success. Uses per Long Rest: your Proficiency Bonus.",
        "Damage Resistance": "Resistance to your ancestry's damage type.",
        "Darkvision": "60 feet.",
        "Draconic Flight (level 5)": "As a Bonus Action, grow spectral wings for 10 minutes and gain a Fly Speed equal to your Speed. Once per Long Rest.",
      },
    },
    "Dwarf": {
      sizes: ["Medium"],
      speed: 30,
      traits: {
        "Darkvision": "120 feet.",
        "Dwarven Resilience": "Resistance to Poison damage, and Advantage on saves against being Poisoned.",
        "Dwarven Toughness": "+1 Hit Point maximum per level (already counted).",
        "Stonecunning": "As a Bonus Action, gain Tremorsense 60 feet for 10 minutes while on or touching stone. Uses per Long Rest: your Proficiency Bonus.",
      },
    },
    "Elf": {
      sizes: ["Medium"],
      speed: 30,
      extraSkills: { count: 1, text: "1 for Keen Senses (Insight, Perception or Survival)" },
      choice: {
        label: "Elven Lineage",
        options: {
          "Drow": "Darkvision reaches 120 feet. You know Dancing Lights, plus Faerie Fire from level 3 and Darkness from level 5.",
          "High Elf": "You know Prestidigitation, which you can swap for another Wizard cantrip after a Long Rest, plus Detect Magic from level 3 and Misty Step from level 5.",
          "Wood Elf": "Speed 35 feet (already counted). You know Druidcraft, plus Longstrider from level 3 and Pass without Trace from level 5.",
        },
      },
      traits: {
        "Darkvision": "60 feet.",
        "Fey Ancestry": "Advantage on saves against being Charmed.",
        "Keen Senses": "Proficiency in Insight, Perception or Survival.",
        "Trance": "You don't need to sleep, magic can't put you to sleep, and you can finish a Long Rest in 4 hours.",
      },
    },
    "Gnome": {
      sizes: ["Small"],
      speed: 30,
      choice: {
        label: "Gnomish Lineage",
        options: {
          "Forest Gnome": "You know Minor Illusion and always have Speak with Animals prepared. Free casts per Long Rest: your Proficiency Bonus.",
          "Rock Gnome": "You know Mending and Prestidigitation, and can build Tiny clockwork devices (up to three at a time).",
        },
      },
      traits: {
        "Darkvision": "60 feet.",
        "Gnomish Cunning": "Advantage on Intelligence, Wisdom and Charisma saves.",
      },
    },
    "Goliath": {
      sizes: ["Medium"],
      speed: 35,
      choice: {
        label: "Giant Ancestry",
        options: {
          "Cloud Giant": "Cloud's Jaunt: as a Bonus Action, teleport up to 30 feet to a space you can see. Uses per Long Rest: your Proficiency Bonus.",
          "Fire Giant": "Fire's Burn: deal an extra 1d10 Fire damage when you hit. Uses per Long Rest: your Proficiency Bonus.",
          "Frost Giant": "Frost's Chill: deal an extra 1d6 Cold damage when you hit, and reduce the target's Speed by 10 feet until your next turn. Uses per Long Rest: your Proficiency Bonus.",
          "Hill Giant": "Hill's Tumble: when you hit and damage a Large or smaller creature, knock it Prone. Uses per Long Rest: your Proficiency Bonus.",
          "Stone Giant": "Stone's Endurance: as a Reaction, reduce damage you take by 1d12 + your Constitution modifier. Uses per Long Rest: your Proficiency Bonus.",
          "Storm Giant": "Storm's Thunder: when a creature within 60 feet damages you, deal 1d8 Thunder damage to it as a Reaction. Uses per Long Rest: your Proficiency Bonus.",
        },
      },
      traits: {
        "Large Form (level 5)": "As a Bonus Action, become Large for 10 minutes: Advantage on Strength checks and +10 feet Speed. Once per Long Rest.",
        "Powerful Build": "Advantage on checks to end the Grappled condition. You count as one size larger for carrying.",
      },
    },
    "Halfling": {
      sizes: ["Small"],
      speed: 30,
      traits: {
        "Brave": "Advantage on saves against being Frightened.",
        "Halfling Nimbleness": "You can move through the space of any creature a size larger than you, but not stop there.",
        "Luck": "When you roll a 1 on the d20 of a D20 Test, reroll it and use the new roll.",
        "Naturally Stealthy": "You can Hide behind a creature at least one size larger than you.",
      },
    },
    "Human": {
      sizes: ["Medium", "Small"],
      speed: 30,
      extraSkills: { count: 1, text: "1 of any kind for Skillful" },
      choice: {
        label: "Versatile (Origin feat)",
        feat: true, // the options are the feats above
      },
      traits: {
        "Resourceful": "Gain Heroic Inspiration whenever you finish a Long Rest.",
        "Skillful": "Proficiency in one skill of your choice.",
      },
    },
    "Orc": {
      sizes: ["Medium"],
      speed: 30,
      traits: {
        "Adrenaline Rush": "Dash as a Bonus Action and gain Temporary Hit Points equal to your Proficiency Bonus. Uses per Short or Long Rest: your Proficiency Bonus.",
        "Darkvision": "120 feet.",
        "Relentless Endurance": "When you drop to 0 Hit Points but aren't killed outright, drop to 1 instead. Once per Long Rest.",
      },
    },
    "Tiefling": {
      sizes: ["Medium", "Small"],
      speed: 30,
      choice: {
        label: "Fiendish Legacy",
        options: {
          "Abyssal": "Resistance to Poison damage. You know Poison Spray, plus Ray of Sickness from level 3 and Hold Person from level 5.",
          "Chthonic": "Resistance to Necrotic damage. You know Chill Touch, plus False Life from level 3 and Ray of Enfeeblement from level 5.",
          "Infernal": "Resistance to Fire damage. You know Fire Bolt, plus Hellish Rebuke from level 3 and Darkness from level 5.",
        },
      },
      traits: {
        "Darkvision": "60 feet.",
        "Otherworldly Presence": "You know the Thaumaturgy cantrip.",
      },
    },
  },

  // A choice some classes make at level 1 that changes numbers on the sheet.
  orders: {
    "Cleric": {
      label: "Divine Order",
      options: {
        "Protector": { martial: true, armor: "heavy" },
        "Thaumaturge": { cantrips: 1, wisdomTo: ["Arcana", "Religion"] },
      },
    },
    "Druid": {
      label: "Primal Order",
      options: {
        "Magician": { cantrips: 1, wisdomTo: ["Arcana", "Nature"] },
        "Warden": { martial: true, armor: "medium" },
      },
    },
  },

  // Skills with doubled proficiency: how many a class has from which level.
  expertise: {
    "Bard": { 2: 2, 9: 4 },
    "Ranger": { 2: 1, 9: 3 },
    "Rogue": { 1: 2, 6: 4 },
    "Wizard": { 2: 1 },
  },

  skills: {
    "Acrobatics": "dex",
    "Animal Handling": "wis",
    "Arcana": "int",
    "Athletics": "str",
    "Deception": "cha",
    "History": "int",
    "Insight": "wis",
    "Intimidation": "cha",
    "Investigation": "int",
    "Medicine": "wis",
    "Nature": "int",
    "Perception": "wis",
    "Performance": "cha",
    "Persuasion": "cha",
    "Religion": "int",
    "Sleight of Hand": "dex",
    "Stealth": "dex",
    "Survival": "wis",
  },

  // Spell slots per class level (row) and spell level (column).
  slots: {
    full: [
      [2],
      [3],
      [4, 2],
      [4, 3],
      [4, 3, 2],
      [4, 3, 3],
      [4, 3, 3, 1],
      [4, 3, 3, 2],
      [4, 3, 3, 3, 1],
      [4, 3, 3, 3, 2],
      [4, 3, 3, 3, 2, 1],
      [4, 3, 3, 3, 2, 1],
      [4, 3, 3, 3, 2, 1, 1],
      [4, 3, 3, 3, 2, 1, 1],
      [4, 3, 3, 3, 2, 1, 1, 1],
      [4, 3, 3, 3, 2, 1, 1, 1],
      [4, 3, 3, 3, 2, 1, 1, 1, 1],
      [4, 3, 3, 3, 3, 1, 1, 1, 1],
      [4, 3, 3, 3, 3, 2, 1, 1, 1],
      [4, 3, 3, 3, 3, 2, 2, 1, 1],
    ],
    half: [
      [2],
      [2],
      [3],
      [3],
      [4, 2],
      [4, 2],
      [4, 3],
      [4, 3],
      [4, 3, 2],
      [4, 3, 2],
      [4, 3, 3],
      [4, 3, 3],
      [4, 3, 3, 1],
      [4, 3, 3, 1],
      [4, 3, 3, 2],
      [4, 3, 3, 2],
      [4, 3, 3, 3, 1],
      [4, 3, 3, 3, 1],
      [4, 3, 3, 3, 2],
      [4, 3, 3, 3, 2],
    ],
  },
};
