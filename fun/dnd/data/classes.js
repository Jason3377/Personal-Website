// All classes and subclasses, with what they get at each level.
//
// suggested   ability scores in the order Str, Dex, Con, Int, Wis, Cha
// features    level: [names]. What each one does is in class-features.js.
// resources   things you can use a limited number of times:
//               uses       20 numbers, one per class level, or an ability such as
//                          "cha": its modifier, but at least 1, from level "from"
//               shortRest  how many uses come back: 0, 1 or "all"
//               longRest   the same for a Long Rest
//               pool: true means "uses" are points to spend, not single uses
// scales      other numbers that grow with your level, one per class level
// subclasses  the class gets one at level 3, with features at "subclassLevels"
//
// "resources" covers the classes from the free rules and the Battle Master. Limited
// uses of the Artificer and the other subclasses still have to be added.
//
// Classes and subclasses with source "SRD 5.2.1" are from the free rules. The other
// names and levels come from dnd2024.wikidot.com and similar fan pages, so check
// them against your books.
//
// Examples:
//   RULES.classes["Fighter"].resources[0].uses[4]   Second Wind uses at level 5
//   RULES.classes["Rogue"].subclasses["Assassin"].features[3]

// The Artificer's suggested scores are our own idea, not from a book.
window.RULES.classes = {
  "Artificer": {
    source: "Eberron: Forge of the Artificer",
    hitDie: 8,
    saves: ["con", "int"],
    suggested: [8, 14, 13, 15, 12, 10],
    skillCount: 2,
    skills: ["Arcana", "History", "Investigation", "Medicine", "Nature", "Perception", "Sleight of Hand"],
    weapons: "Simple weapons",
    tools: "Thieves' Tools, Tinker's Tools and one type of Artisan's Tools",
    armor: ["light", "medium", "shield"],
    spells: {
      ability: "int",
      slots: "half",
      cantrips: [2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4],
      prepared: [2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15],
    },
    gear: [
      {
        items: [
          ["Studded Leather Armor", 1],
          ["Dagger", 1],
          ["Thieves' Tools", 1],
          ["Tinker's Tools", 1],
          ["Dungeoneer's Pack", 1],
        ],
        gold: 16,
      },
      { items: [], gold: 150 },
    ],
    features: {
      1: ["Spellcasting", "Tinker's Magic"],
      2: ["Replicate Magic Item"],
      4: ["Ability Score Improvement"],
      6: ["Magic Item Tinker"],
      7: ["Flash of Genius"],
      8: ["Ability Score Improvement"],
      10: ["Magic Item Adept"],
      11: ["Spell-Storing Item"],
      12: ["Ability Score Improvement"],
      14: ["Advanced Artifice"],
      16: ["Ability Score Improvement"],
      18: ["Magic Item Master"],
      19: ["Epic Boon"],
      20: ["Soul of Artifice"],
    },
    resources: [],
    scales: {
      "Plans known": [0, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 7, 8, 8, 8],
      "Magic items": [0, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6],
    },
    subclassLevels: [3, 5, 9, 15],
    subclasses: {
      "Alchemist": {
        source: "Eberron: Forge of the Artificer",
        features: {
          3: ["Tool Proficiency", "Potion Crafting", "Alchemist Spells", "Experimental Elixir"],
          5: ["Alchemical Savant"],
          9: ["Restorative Reagents"],
          15: ["Chemical Mastery"],
        },
      },
      "Armorer": {
        source: "Eberron: Forge of the Artificer",
        features: {
          3: ["Tools of the Trade", "Armorer Spells", "Arcane Armor", "Armor Model"],
          5: ["Extra Attack"],
          9: ["Improved Armorer"],
          15: ["Perfected Armor"],
        },
      },
      "Artillerist": {
        source: "Eberron: Forge of the Artificer",
        features: {
          3: ["Ranged Weaponry", "Tool Proficiency", "Wand Crafting", "Artillerist Spells", "Eldritch Cannon"],
          5: ["Arcane Firearm"],
          9: ["Explosive Cannon"],
          15: ["Fortified Position"],
        },
      },
      "Battle Smith": {
        source: "Eberron: Forge of the Artificer",
        features: {
          3: ["Tool Proficiency", "Weapon Crafting", "Battle Smith Spells", "Arcane Empowerment", "Weapon Knowledge", "Steel Defender"],
          5: ["Extra Attack"],
          9: ["Arcane Jolt"],
          15: ["Improved Defender"],
        },
      },
      "Cartographer": {
        source: "Eberron: Forge of the Artificer",
        features: {
          3: ["Tools of the Trade", "Cartographer Spells", "Adventurer's Atlas", "Mapping Magic"],
          5: ["Guided Precision"],
          9: ["Ingenious Movement"],
          15: ["Superior Atlas"],
        },
      },
      "Reanimator": {
        source: "Ravenloft: The Horrors Within",
        features: {
          3: ["Reanimator Spells", "Reanimator's Skill Set", "Reanimated Companion"],
          5: ["Strange Modifications"],
          9: ["Improved Reanimation", "Macabre Modifications"],
          15: ["Refined Reanimation"],
        },
      },
    },
  },
  "Barbarian": {
    source: "SRD 5.2.1",
    hitDie: 12,
    saves: ["str", "con"],
    suggested: [15, 13, 14, 10, 12, 8],
    skillCount: 2,
    skills: ["Animal Handling", "Athletics", "Intimidation", "Nature", "Perception", "Survival"],
    weapons: "Simple and Martial weapons",
    armor: ["light", "medium", "shield"],
    gear: [{ items: [["Greataxe", 1], ["Handaxe", 4], ["Explorer's Pack", 1]], gold: 15 }, { items: [], gold: 75 }],
    features: {
      1: ["Rage", "Unarmored Defense", "Weapon Mastery"],
      2: ["Danger Sense", "Reckless Attack"],
      3: ["Primal Knowledge"],
      4: ["Ability Score Improvement"],
      5: ["Extra Attack", "Fast Movement"],
      7: ["Feral Instinct", "Instinctive Pounce"],
      8: ["Ability Score Improvement"],
      9: ["Brutal Strike"],
      11: ["Relentless Rage"],
      12: ["Ability Score Improvement"],
      13: ["Improved Brutal Strike"],
      15: ["Persistent Rage"],
      16: ["Ability Score Improvement"],
      17: ["Improved Brutal Strike"],
      18: ["Indomitable Might"],
      19: ["Epic Boon"],
      20: ["Primal Champion"],
    },
    resources: [
      {
        name: "Rage",
        uses: [2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6, 6],
        shortRest: 1,
        longRest: "all",
      },
      {
        name: "Persistent Rage",
        uses: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1],
        shortRest: 0,
        longRest: "all",
      },
    ],
    scales: {
      "Rage Damage": [2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4],
      "Weapon Mastery": [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
    },
    subclassLevels: [3, 6, 10, 14],
    subclasses: {
      "Path of the Berserker": {
        source: "SRD 5.2.1",
        features: { 3: ["Frenzy"], 6: ["Mindless Rage"], 10: ["Retaliation"], 14: ["Intimidating Presence"] },
      },
      "Path of the Wild Heart": {
        source: "Player's Handbook",
        features: {
          3: ["Animal Speaker", "Rage of the Wilds"],
          6: ["Aspect of the Wilds"],
          10: ["Nature Speaker"],
          14: ["Power of the Wilds"],
        },
      },
      "Path of the World Tree": {
        source: "Player's Handbook",
        features: {
          3: ["Vitality of the Tree"],
          6: ["Branches of the Tree"],
          10: ["Battering Roots"],
          14: ["Travel along the Tree"],
        },
      },
      "Path of the Zealot": {
        source: "Player's Handbook",
        features: {
          3: ["Divine Fury", "Warrior of the Gods"],
          6: ["Fanatical Focus"],
          10: ["Zealous Presence"],
          14: ["Rage of the Gods"],
        },
      },
    },
  },
  "Bard": {
    source: "SRD 5.2.1",
    hitDie: 8,
    saves: ["dex", "cha"],
    suggested: [8, 14, 12, 13, 10, 15],
    skillCount: 3,
    skills: "any",
    weapons: "Simple weapons",
    tools: "Choose 3 Musical Instruments",
    armor: ["light"],
    spells: {
      ability: "cha",
      slots: "full",
      cantrips: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
      prepared: [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
    },
    gear: [
      { items: [["Leather Armor", 1], ["Dagger", 2], ["Musical Instrument", 1], ["Entertainer's Pack", 1]], gold: 19 },
      { items: [], gold: 90 },
    ],
    features: {
      1: ["Bardic Inspiration", "Spellcasting"],
      2: ["Expertise", "Jack of All Trades"],
      4: ["Ability Score Improvement"],
      5: ["Font of Inspiration"],
      7: ["Countercharm"],
      8: ["Ability Score Improvement"],
      9: ["Expertise"],
      10: ["Magical Secrets"],
      12: ["Ability Score Improvement"],
      16: ["Ability Score Improvement"],
      18: ["Superior Inspiration"],
      19: ["Epic Boon"],
      20: ["Words of Creation"],
    },
    resources: [
      {
        name: "Bardic Inspiration",
        uses: "cha",
        from: 1,
        shortRestFrom: { level: 5, gives: "all" },
        shortRest: 0,
        longRest: "all",
      },
    ],
    scales: {
      "Bardic Die": ["d6", "d6", "d6", "d6", "d8", "d8", "d8", "d8", "d8", "d10", "d10", "d10", "d10", "d10", "d12", "d12", "d12", "d12", "d12", "d12"],
    },
    subclassLevels: [3, 6, 14],
    subclasses: {
      "College of Dance": {
        source: "Player's Handbook",
        features: { 3: ["Dazzling Footwork"], 6: ["Inspiring Movement", "Tandem Footwork"], 14: ["Leading Evasion"] },
      },
      "College of Glamour": {
        source: "Player's Handbook",
        features: { 3: ["Beguiling Magic", "Mantle of Inspiration"], 6: ["Mantle of Majesty"], 14: ["Unbreakable Majesty"] },
      },
      "College of Lore": {
        source: "SRD 5.2.1",
        features: { 3: ["Bonus Proficiencies", "Cutting Words"], 6: ["Magical Discoveries"], 14: ["Peerless Skill"] },
      },
      "College of Spirits": {
        source: "Ravenloft: The Horrors Within",
        features: { 3: ["Channeler", "Spirits from Beyond"], 6: ["Empowered Channeling"], 14: ["Mystical Connection"] },
      },
      "College of the Moon": {
        source: "Heroes of Faerun",
        features: { 3: ["Moon's Inspiration", "Primal Lore"], 6: ["Blessing of Moonlight"], 14: ["Eventide's Splendor"] },
      },
      "College of Valor": {
        source: "Player's Handbook",
        features: { 3: ["Combat Inspiration", "Martial Training"], 6: ["Extra Attack"], 14: ["Battle Magic"] },
      },
    },
  },
  "Cleric": {
    source: "SRD 5.2.1",
    hitDie: 8,
    saves: ["wis", "cha"],
    suggested: [14, 8, 13, 10, 15, 12],
    skillCount: 2,
    skills: ["History", "Insight", "Medicine", "Persuasion", "Religion"],
    weapons: "Simple weapons",
    armor: ["light", "medium", "shield"],
    spells: {
      ability: "wis",
      slots: "full",
      cantrips: [3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
      prepared: [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
    },
    gear: [
      { items: [["Chain Shirt", 1], ["Shield", 1], ["Mace", 1], ["Holy Symbol", 1], ["Priest's Pack", 1]], gold: 7 },
      { items: [], gold: 110 },
    ],
    features: {
      1: ["Spellcasting", "Divine Order"],
      2: ["Channel Divinity"],
      4: ["Ability Score Improvement"],
      5: ["Sear Undead"],
      7: ["Blessed Strikes"],
      8: ["Ability Score Improvement"],
      10: ["Divine Intervention"],
      12: ["Ability Score Improvement"],
      14: ["Improved Blessed Strikes"],
      16: ["Ability Score Improvement"],
      19: ["Epic Boon"],
      20: ["Greater Divine Intervention"],
    },
    resources: [
      {
        name: "Channel Divinity",
        uses: [0, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4],
        shortRest: 1,
        longRest: "all",
      },
      {
        name: "Divine Intervention",
        uses: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        shortRest: 0,
        longRest: "all",
      },
    ],
    scales: {},
    subclassLevels: [3, 6, 17],
    subclasses: {
      "Arcana Domain": {
        source: "Arcana Unleashed",
        features: {
          3: ["Arcana Domain Spells", "Modify Magic", "Student of Arcana"],
          6: ["Dispelling Recovery"],
          17: ["Magical Mastery"],
        },
      },
      "Grave Domain": {
        source: "Ravenloft: The Horrors Within",
        features: {
          3: ["Grave Domain Spells", "Circle of Mortality", "Path to the Grave"],
          6: ["Sentinel at Death's Door"],
          17: ["Divine Reaper"],
        },
      },
      "Knowledge Domain": {
        source: "Heroes of Faerun",
        features: {
          3: ["Blessings of Knowledge", "Knowledge Domain Spells", "Mind Magic"],
          6: ["Unfettered Mind"],
          17: ["Divine Foreknowledge"],
        },
      },
      "Life Domain": {
        source: "SRD 5.2.1",
        features: {
          3: ["Disciple of Life", "Life Domain Spells", "Preserve Life"],
          6: ["Blessed Healer"],
          17: ["Supreme Healing"],
        },
      },
      "Light Domain": {
        source: "Player's Handbook",
        features: {
          3: ["Light Domain Spells", "Radiance of the Dawn", "Warding Flare"],
          6: ["Improved Warding Flare"],
          17: ["Corona of Light"],
        },
      },
      "Trickery Domain": {
        source: "Player's Handbook",
        features: {
          3: ["Blessing of the Trickster", "Trickery Domain Spells", "Invoke Duplicity"],
          6: ["Trickster's Transposition"],
          17: ["Improved Duplicity"],
        },
      },
      "War Domain": {
        source: "Player's Handbook",
        features: { 3: ["Guided Strike", "War Domain Spells", "War Priest"], 6: ["War God's Blessing"], 17: ["Avatar of Battle"] },
      },
    },
  },
  "Druid": {
    source: "SRD 5.2.1",
    hitDie: 8,
    saves: ["int", "wis"],
    suggested: [8, 12, 14, 13, 15, 10],
    skillCount: 2,
    skills: ["Animal Handling", "Arcana", "Insight", "Medicine", "Nature", "Perception", "Religion", "Survival"],
    weapons: "Simple weapons",
    tools: "Herbalism Kit",
    armor: ["light", "shield"],
    spells: {
      ability: "wis",
      slots: "full",
      cantrips: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
      prepared: [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
    },
    gear: [
      {
        items: [
          ["Leather Armor", 1],
          ["Shield", 1],
          ["Sickle", 1],
          ["Druidic Focus (Quarterstaff)", 1],
          ["Explorer's Pack", 1],
          ["Herbalism Kit", 1],
        ],
        gold: 9,
      },
      { items: [], gold: 50 },
    ],
    features: {
      1: ["Spellcasting", "Druidic", "Primal Order"],
      2: ["Wild Shape", "Wild Companion"],
      4: ["Ability Score Improvement"],
      5: ["Wild Resurgence"],
      7: ["Elemental Fury"],
      8: ["Ability Score Improvement"],
      12: ["Ability Score Improvement"],
      15: ["Improved Elemental Fury"],
      16: ["Ability Score Improvement"],
      18: ["Beast Spells"],
      19: ["Epic Boon"],
      20: ["Archdruid"],
    },
    resources: [
      {
        name: "Wild Shape",
        uses: [0, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4],
        shortRest: 1,
        longRest: "all",
      },
    ],
    scales: {},
    subclassLevels: [3, 6, 10, 14],
    subclasses: {
      "Circle of the Land": {
        source: "SRD 5.2.1",
        features: {
          3: ["Circle of the Land Spells", "Land's Aid"],
          6: ["Natural Recovery"],
          10: ["Nature's Ward"],
          14: ["Nature's Sanctuary"],
        },
      },
      "Circle of the Moon": {
        source: "Player's Handbook",
        features: {
          3: ["Circle Forms", "Circle of the Moon Spells"],
          6: ["Improved Circle Forms"],
          10: ["Moonlight Step"],
          14: ["Lunar Form"],
        },
      },
      "Circle of the Sea": {
        source: "Player's Handbook",
        features: {
          3: ["Circle of the Sea Spells", "Wrath of the Sea"],
          6: ["Aquatic Affinity"],
          10: ["Stormborn"],
          14: ["Oceanic Gift"],
        },
      },
      "Circle of the Stars": {
        source: "Player's Handbook",
        features: { 3: ["Star Map", "Starry Form"], 6: ["Cosmic Omen"], 10: ["Twinkling Constellations"], 14: ["Full of Stars"] },
      },
    },
  },
  "Fighter": {
    source: "SRD 5.2.1",
    hitDie: 10,
    saves: ["str", "con"],
    suggested: [15, 14, 13, 8, 10, 12],
    skillCount: 2,
    skills: ["Acrobatics", "Animal Handling", "Athletics", "History", "Insight", "Intimidation", "Persuasion", "Perception", "Survival"],
    weapons: "Simple and Martial weapons",
    armor: ["light", "medium", "heavy", "shield"],
    gear: [
      { items: [["Chain Mail", 1], ["Greatsword", 1], ["Flail", 1], ["Javelin", 8], ["Dungeoneer's Pack", 1]], gold: 4 },
      {
        items: [
          ["Studded Leather Armor", 1],
          ["Scimitar", 1],
          ["Shortsword", 1],
          ["Longbow", 1],
          ["Arrows", 20],
          ["Quiver", 1],
          ["Dungeoneer's Pack", 1],
        ],
        gold: 11,
      },
      { items: [], gold: 155 },
    ],
    features: {
      1: ["Fighting Style", "Second Wind", "Weapon Mastery"],
      2: ["Action Surge (one use)", "Tactical Mind"],
      4: ["Ability Score Improvement"],
      5: ["Extra Attack", "Tactical Shift"],
      6: ["Ability Score Improvement"],
      8: ["Ability Score Improvement"],
      9: ["Indomitable (one use)", "Tactical Master"],
      11: ["Two Extra Attacks"],
      12: ["Ability Score Improvement"],
      13: ["Indomitable (two uses)", "Studied Attacks"],
      14: ["Ability Score Improvement"],
      16: ["Ability Score Improvement"],
      17: ["Action Surge (two uses)", "Indomitable (three uses)"],
      19: ["Epic Boon"],
      20: ["Three Extra Attacks"],
    },
    resources: [
      {
        name: "Second Wind",
        uses: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
        shortRest: 1,
        longRest: "all",
      },
      {
        name: "Action Surge",
        uses: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2],
        shortRest: "all",
        longRest: "all",
      },
      {
        name: "Indomitable",
        uses: [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3],
        shortRest: 0,
        longRest: "all",
      },
    ],
    scales: {
      "Attacks per Attack action": [1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4],
      "Weapon Mastery": [3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6],
    },
    subclassLevels: [3, 7, 10, 15, 18],
    subclasses: {
      "Arcane Archer": {
        source: "Arcana Unleashed",
        features: {
          3: ["Arcane Archer Lore", "Arcane Shot"],
          7: ["Curving Shot", "Magical Ammunition"],
          10: ["Ever-Ready Shot"],
          15: ["Indomitable Teleport"],
          18: ["Masterful Shots"],
        },
      },
      "Banneret": {
        source: "Heroes of Faerun",
        features: {
          3: ["Knightly Envoy", "Group Recovery"],
          7: ["Team Tactics"],
          10: ["Rallying Surge"],
          15: ["Shared Resilience"],
          18: ["Inspiring Commander"],
        },
      },
      "Battle Master": {
        source: "Player's Handbook",
        features: {
          3: ["Combat Superiority", "Student of War"],
          7: ["Know Your Enemy"],
          10: ["Improved Combat Superiority"],
          15: ["Relentless"],
          18: ["Ultimate Combat Superiority"],
        },
        resources: [
          {
            name: "Superiority Dice",
            uses: [0, 0, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6],
            shortRest: "all",
            longRest: "all",
          },
        ],
        scales: {
          "Superiority Die": ["", "", "d8", "d8", "d8", "d8", "d8", "d8", "d8", "d10", "d10", "d10", "d10", "d10", "d10", "d10", "d10", "d12", "d12", "d12"],
          "Maneuvers known": [0, 0, 3, 3, 3, 3, 5, 5, 5, 7, 7, 7, 7, 7, 9, 9, 9, 9, 9, 9],
        },
      },
      "Champion": {
        source: "SRD 5.2.1",
        features: {
          3: ["Improved Critical", "Remarkable Athlete"],
          7: ["Additional Fighting Style"],
          10: ["Heroic Warrior"],
          15: ["Superior Critical"],
          18: ["Survivor"],
        },
      },
      "Eldritch Knight": {
        source: "Player's Handbook",
        features: {
          3: ["Spellcasting", "War Bond"],
          7: ["War Magic"],
          10: ["Eldritch Strike"],
          15: ["Arcane Charge"],
          18: ["Improved War Magic"],
        },
      },
      "Psi Warrior": {
        source: "Player's Handbook",
        features: {
          3: ["Psionic Power"],
          7: ["Telekinetic Adept"],
          10: ["Guarded Mind"],
          15: ["Bulwark of Force"],
          18: ["Telekinetic Master"],
        },
      },
      "Sorrow Knight": {
        source: "D&D Beyond Drops",
        features: {
          3: ["Despairing Strikes", "Solemn Gaze"],
          7: ["Dreaded Appearance"],
          10: ["Unsettled Strikes"],
          15: ["Grim Constitution"],
          18: ["Grieving Mantle"],
        },
      },
    },
  },
  "Monk": {
    source: "SRD 5.2.1",
    hitDie: 8,
    saves: ["str", "dex"],
    suggested: [12, 15, 13, 10, 14, 8],
    skillCount: 2,
    skills: ["Acrobatics", "Athletics", "History", "Insight", "Religion", "Stealth"],
    weapons: "Simple weapons and Martial weapons that have the Light property",
    tools: "Choose one type of Artisan's Tools or Musical Instrument",
    armor: [],
    gear: [
      {
        items: [["Spear", 1], ["Dagger", 5], ["Artisan's Tools or Musical Instrument", 1], ["Explorer's Pack", 1]],
        gold: 11,
      },
      { items: [], gold: 50 },
    ],
    features: {
      1: ["Martial Arts", "Unarmored Defense"],
      2: ["Monk's Focus", "Unarmored Movement", "Uncanny Metabolism"],
      3: ["Deflect Attacks"],
      4: ["Ability Score Improvement", "Slow Fall"],
      5: ["Extra Attack", "Stunning Strike"],
      6: ["Empowered Strikes"],
      7: ["Evasion"],
      8: ["Ability Score Improvement"],
      9: ["Acrobatic Movement"],
      10: ["Heightened Focus", "Self-Restoration"],
      12: ["Ability Score Improvement"],
      13: ["Deflect Energy"],
      14: ["Disciplined Survivor"],
      15: ["Perfect Focus"],
      16: ["Ability Score Improvement"],
      18: ["Superior Defense"],
      19: ["Epic Boon"],
      20: ["Body and Mind"],
    },
    resources: [
      {
        name: "Focus Points",
        uses: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
        shortRest: "all",
        longRest: "all",
      },
      {
        name: "Uncanny Metabolism",
        uses: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        shortRest: 0,
        longRest: "all",
      },
    ],
    scales: {
      "Martial Arts die": ["1d6", "1d6", "1d6", "1d6", "1d8", "1d8", "1d8", "1d8", "1d8", "1d8", "1d10", "1d10", "1d10", "1d10", "1d10", "1d10", "1d12", "1d12", "1d12", "1d12"],
      "Unarmored Movement": [0, 10, 10, 10, 10, 15, 15, 15, 15, 20, 20, 20, 20, 25, 25, 25, 25, 30, 30, 30],
    },
    subclassLevels: [3, 6, 11, 17],
    subclasses: {
      "Warrior of Mercy": {
        source: "Player's Handbook",
        features: {
          3: ["Hand of Harm", "Hand of Healing", "Implements of Mercy"],
          6: ["Physician's Touch"],
          11: ["Flurry of Healing and Harm"],
          17: ["Hand of Ultimate Mercy"],
        },
      },
      "Warrior of Shadow": {
        source: "Player's Handbook",
        features: { 3: ["Shadow Arts"], 6: ["Shadow Step"], 11: ["Improved Shadow Step"], 17: ["Cloak of Shadows"] },
      },
      "Warrior of the Elements": {
        source: "Player's Handbook",
        features: {
          3: ["Elemental Attunement", "Manipulate Elements"],
          6: ["Elemental Burst"],
          11: ["Stride of the Elements"],
          17: ["Elemental Epitome"],
        },
      },
      "Warrior of the Mystic Arts": {
        source: "Arcana Unleashed",
        features: {
          3: ["Spellcasting"],
          6: ["Mystic Fighting Style", "Mystic Focus"],
          11: ["Focused Strike"],
          17: ["Improved Mystic Fighting Style"],
        },
      },
      "Warrior of the Open Hand": {
        source: "SRD 5.2.1",
        features: { 3: ["Open Hand Technique"], 6: ["Wholeness of Body"], 11: ["Fleet Step"], 17: ["Quivering Palm"] },
      },
    },
  },
  "Paladin": {
    source: "SRD 5.2.1",
    hitDie: 10,
    saves: ["wis", "cha"],
    suggested: [15, 10, 13, 8, 12, 14],
    skillCount: 2,
    skills: ["Athletics", "Insight", "Intimidation", "Medicine", "Persuasion", "Religion"],
    weapons: "Simple and Martial weapons",
    armor: ["light", "medium", "heavy", "shield"],
    spells: { ability: "cha", slots: "half", prepared: [2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15] },
    gear: [
      {
        items: [["Chain Mail", 1], ["Shield", 1], ["Longsword", 1], ["Javelin", 6], ["Holy Symbol", 1], ["Priest's Pack", 1]],
        gold: 9,
      },
      { items: [], gold: 150 },
    ],
    features: {
      1: ["Lay On Hands", "Spellcasting", "Weapon Mastery"],
      2: ["Fighting Style", "Paladin's Smite"],
      3: ["Channel Divinity"],
      4: ["Ability Score Improvement"],
      5: ["Extra Attack", "Faithful Steed"],
      6: ["Aura of Protection"],
      8: ["Ability Score Improvement"],
      9: ["Abjure Foes"],
      10: ["Aura of Courage"],
      11: ["Radiant Strikes"],
      12: ["Ability Score Improvement"],
      14: ["Restoring Touch"],
      16: ["Ability Score Improvement"],
      18: ["Aura Expansion"],
      19: ["Epic Boon"],
    },
    resources: [
      {
        name: "Lay On Hands",
        uses: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100],
        pool: true,
        shortRest: 0,
        longRest: "all",
      },
      {
        name: "Paladin's Smite",
        uses: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        shortRest: 0,
        longRest: "all",
      },
      {
        name: "Channel Divinity",
        uses: [0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
        shortRest: 1,
        longRest: "all",
      },
      {
        name: "Faithful Steed",
        uses: [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        shortRest: 0,
        longRest: "all",
      },
    ],
    scales: { "Weapon Mastery": [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2] },
    subclassLevels: [3, 7, 15, 20],
    subclasses: {
      "Oath of Devotion": {
        source: "SRD 5.2.1",
        features: {
          3: ["Oath of Devotion Spells", "Sacred Weapon"],
          7: ["Aura of Devotion"],
          15: ["Smite of Protection"],
          20: ["Holy Nimbus"],
        },
      },
      "Oath of Glory": {
        source: "Player's Handbook",
        features: {
          3: ["Inspiring Smite", "Oath of Glory Spells", "Peerless Athlete"],
          7: ["Aura of Alacrity"],
          15: ["Glorious Defense"],
          20: ["Living Legend"],
        },
      },
      "Oath of the Ancients": {
        source: "Player's Handbook",
        features: {
          3: ["Nature's Wrath", "Oath of the Ancients Spells"],
          7: ["Aura of Warding"],
          15: ["Undying Sentinel"],
          20: ["Elder Champion"],
        },
      },
      "Oath of the Noble Genies": {
        source: "Heroes of Faerun",
        features: {
          3: ["Elemental Smite", "Genie Spells", "Genie's Splendor"],
          7: ["Aura of Elemental Shielding"],
          15: ["Elemental Rebuke"],
          20: ["Noble Scion"],
        },
      },
      "Oath of Vengeance": {
        source: "Player's Handbook",
        features: {
          3: ["Oath of Vengeance Spells", "Vow of Enmity"],
          7: ["Relentless Avenger"],
          15: ["Soul of Vengeance"],
          20: ["Avenging Angel"],
        },
      },
    },
  },
  "Ranger": {
    source: "SRD 5.2.1",
    hitDie: 10,
    saves: ["str", "dex"],
    suggested: [12, 15, 13, 8, 14, 10],
    skillCount: 3,
    skills: ["Animal Handling", "Athletics", "Insight", "Investigation", "Nature", "Perception", "Stealth", "Survival"],
    weapons: "Simple and Martial weapons",
    armor: ["light", "medium", "shield"],
    spells: { ability: "wis", slots: "half", prepared: [2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15] },
    gear: [
      {
        items: [
          ["Studded Leather Armor", 1],
          ["Scimitar", 1],
          ["Shortsword", 1],
          ["Longbow", 1],
          ["Arrows", 20],
          ["Quiver", 1],
          ["Druidic Focus (sprig of mistletoe)", 1],
          ["Explorer's Pack", 1],
        ],
        gold: 7,
      },
      { items: [], gold: 150 },
    ],
    features: {
      1: ["Spellcasting", "Favored Enemy", "Weapon Mastery"],
      2: ["Deft Explorer", "Fighting Style"],
      4: ["Ability Score Improvement"],
      5: ["Extra Attack"],
      6: ["Roving"],
      8: ["Ability Score Improvement"],
      9: ["Expertise"],
      10: ["Tireless"],
      12: ["Ability Score Improvement"],
      13: ["Relentless Hunter"],
      14: ["Nature's Veil"],
      16: ["Ability Score Improvement"],
      17: ["Precise Hunter"],
      18: ["Feral Senses"],
      19: ["Epic Boon"],
      20: ["Foe Slayer"],
    },
    resources: [
      {
        name: "Favored Enemy",
        uses: [2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6],
        shortRest: 0,
        longRest: "all",
      },
      { name: "Tireless", uses: "wis", from: 10, shortRest: 0, longRest: "all" },
      { name: "Nature's Veil", uses: "wis", from: 14, shortRest: 0, longRest: "all" },
    ],
    scales: { "Weapon Mastery": [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2] },
    subclassLevels: [3, 7, 11, 15],
    subclasses: {
      "Beast Master": {
        source: "Player's Handbook",
        features: { 3: ["Primal Companion"], 7: ["Exceptional Training"], 11: ["Bestial Fury"], 15: ["Share Spells"] },
      },
      "Fey Wanderer": {
        source: "Player's Handbook",
        features: {
          3: ["Dreadful Strikes", "Fey Wanderer Spells", "Otherworldly Glamour"],
          7: ["Beguiling Twist"],
          11: ["Fey Reinforcements"],
          15: ["Misty Wanderer"],
        },
      },
      "Gloom Stalker": {
        source: "Player's Handbook",
        features: {
          3: ["Dread Ambusher", "Gloom Stalker Spells", "Umbral Sight"],
          7: ["Iron Mind"],
          11: ["Stalker's Flurry"],
          15: ["Shadowy Dodge"],
        },
      },
      "Hollow Warden": {
        source: "Ravenloft: The Horrors Within",
        features: {
          3: ["Hollow Warden Spells", "Wrath of the Wild"],
          7: ["Hungering Might"],
          11: ["Rot and Violence"],
          15: ["Ancient Might"],
        },
      },
      "Hunter": {
        source: "SRD 5.2.1",
        features: {
          3: ["Hunter's Lore", "Hunter's Prey"],
          7: ["Defensive Tactics"],
          11: ["Superior Hunter's Prey"],
          15: ["Superior Hunter's Defense"],
        },
      },
      "Winter Walker": {
        source: "Heroes of Faerun",
        features: {
          3: ["Frigid Explorer", "Hunter's Rime", "Winter Walker Spells"],
          7: ["Fortifying Soul"],
          11: ["Chilling Retribution"],
          15: ["Frozen Haunt"],
        },
      },
    },
  },
  "Rogue": {
    source: "SRD 5.2.1",
    hitDie: 8,
    saves: ["dex", "int"],
    suggested: [12, 15, 13, 14, 10, 8],
    skillCount: 4,
    skills: ["Acrobatics", "Athletics", "Deception", "Insight", "Intimidation", "Investigation", "Perception", "Persuasion", "Sleight of Hand", "Stealth"],
    weapons: "Simple weapons and Martial weapons that have the Finesse or Light property",
    tools: "Thieves' Tools",
    armor: ["light"],
    gear: [
      {
        items: [
          ["Leather Armor", 1],
          ["Dagger", 2],
          ["Shortsword", 1],
          ["Shortbow", 1],
          ["Arrows", 20],
          ["Quiver", 1],
          ["Thieves' Tools", 1],
          ["Burglar's Pack", 1],
        ],
        gold: 8,
      },
      { items: [], gold: 100 },
    ],
    features: {
      1: ["Expertise", "Sneak Attack", "Thieves' Cant", "Weapon Mastery"],
      2: ["Cunning Action"],
      3: ["Steady Aim"],
      4: ["Ability Score Improvement"],
      5: ["Cunning Strike", "Uncanny Dodge"],
      6: ["Expertise"],
      7: ["Evasion", "Reliable Talent"],
      8: ["Ability Score Improvement"],
      10: ["Ability Score Improvement"],
      11: ["Improved Cunning Strike"],
      12: ["Ability Score Improvement"],
      14: ["Devious Strikes"],
      15: ["Slippery Mind"],
      16: ["Ability Score Improvement"],
      18: ["Elusive"],
      19: ["Epic Boon"],
      20: ["Stroke of Luck"],
    },
    resources: [
      {
        name: "Stroke of Luck",
        uses: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        shortRest: "all",
        longRest: "all",
      },
    ],
    scales: {
      "Sneak Attack": ["1d6", "1d6", "2d6", "2d6", "3d6", "3d6", "4d6", "4d6", "5d6", "5d6", "6d6", "6d6", "7d6", "7d6", "8d6", "8d6", "9d6", "9d6", "10d6", "10d6"],
      "Weapon Mastery": [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
    },
    subclassLevels: [3, 9, 13, 17],
    subclasses: {
      "Arcane Trickster": {
        source: "Player's Handbook",
        features: {
          3: ["Spellcasting", "Mage Hand Legerdemain"],
          9: ["Magical Ambush"],
          13: ["Versatile Trickster"],
          17: ["Spell Thief"],
        },
      },
      "Assassin": {
        source: "Player's Handbook",
        features: {
          3: ["Assassinate", "Assassin's Tools"],
          9: ["Infiltration Expertise"],
          13: ["Envenom Weapons"],
          17: ["Death Strike"],
        },
      },
      "Phantom": {
        source: "Ravenloft: The Horrors Within",
        features: {
          3: ["Wails from the Grave", "Whispers of the Dead"],
          9: ["Tokens of the Departed", "Voice of Death"],
          13: ["Ghost Walk"],
          17: ["Death's Friend"],
        },
      },
      "Scion of the Three": {
        source: "Heroes of Faerun",
        features: {
          3: ["Bloodthirst", "Dread Allegiance"],
          9: ["Strike Fear"],
          13: ["Aura of Malevolence"],
          17: ["Dread Incarnate"],
        },
      },
      "Soulknife": {
        source: "Player's Handbook",
        features: { 3: ["Psionic Power", "Psychic Blades"], 9: ["Soul Blades"], 13: ["Psychic Veil"], 17: ["Rend Mind"] },
      },
      "Thief": {
        source: "SRD 5.2.1",
        features: {
          3: ["Fast Hands", "Second-Story Work"],
          9: ["Supreme Sneak"],
          13: ["Use Magic Device"],
          17: ["Thief's Reflexes"],
        },
      },
    },
  },
  "Sorcerer": {
    source: "SRD 5.2.1",
    hitDie: 6,
    saves: ["con", "cha"],
    suggested: [10, 13, 14, 8, 12, 15],
    skillCount: 2,
    skills: ["Arcana", "Deception", "Insight", "Intimidation", "Persuasion", "Religion"],
    weapons: "Simple weapons",
    armor: [],
    spells: {
      ability: "cha",
      slots: "full",
      cantrips: [4, 4, 4, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6],
      prepared: [2, 4, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
    },
    gear: [
      { items: [["Spear", 1], ["Dagger", 2], ["Arcane Focus (crystal)", 1], ["Dungeoneer's Pack", 1]], gold: 28 },
      { items: [], gold: 50 },
    ],
    features: {
      1: ["Spellcasting", "Innate Sorcery"],
      2: ["Font of Magic", "Metamagic"],
      4: ["Ability Score Improvement"],
      5: ["Sorcerous Restoration"],
      7: ["Sorcery Incarnate"],
      8: ["Ability Score Improvement"],
      10: ["Metamagic"],
      12: ["Ability Score Improvement"],
      16: ["Ability Score Improvement"],
      17: ["Metamagic"],
      19: ["Epic Boon"],
      20: ["Arcane Apotheosis"],
    },
    resources: [
      {
        name: "Innate Sorcery",
        uses: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
        shortRest: 0,
        longRest: "all",
      },
      {
        name: "Sorcery Points",
        uses: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
        shortRest: 0,
        longRest: "all",
      },
      {
        name: "Sorcerous Restoration",
        uses: [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        shortRest: 0,
        longRest: "all",
      },
    ],
    scales: { "Metamagic options": [0, 2, 2, 2, 2, 2, 2, 2, 2, 4, 4, 4, 4, 4, 4, 4, 6, 6, 6, 6] },
    subclassLevels: [3, 6, 14, 18],
    subclasses: {
      "Aberrant Sorcery": {
        source: "Player's Handbook",
        features: {
          3: ["Psionic Spells", "Telepathic Speech"],
          6: ["Psionic Sorcery", "Psychic Defenses"],
          14: ["Revelation in Flesh"],
          18: ["Warping Implosion"],
        },
      },
      "Clockwork Sorcery": {
        source: "Player's Handbook",
        features: {
          3: ["Clockwork Spells", "Restore Balance"],
          6: ["Bastion of Law"],
          14: ["Trance of Order"],
          18: ["Clockwork Cavalcade"],
        },
      },
      "Draconic Sorcery": {
        source: "SRD 5.2.1",
        features: {
          3: ["Draconic Resilience", "Draconic Spells"],
          6: ["Elemental Affinity"],
          14: ["Dragon Wings"],
          18: ["Dragon Companion"],
        },
      },
      "Shadow Sorcery": {
        source: "Ravenloft: The Horrors Within",
        features: { 3: ["Shadow Spells", "Power of Shadow"], 6: ["Beasts of Ill Omen"], 14: ["Shadow Walk"], 18: ["Umbral Form"] },
      },
      "Spellfire Sorcery": {
        source: "Heroes of Faerun",
        features: {
          3: ["Spellfire Burst", "Spellfire Spells"],
          6: ["Absorb Spells"],
          14: ["Honed Spellfire"],
          18: ["Crown of Spellfire"],
        },
      },
      "Wild Magic Sorcery": {
        source: "Player's Handbook",
        features: { 3: ["Wild Magic Surge", "Tides of Chaos"], 6: ["Bend Luck"], 14: ["Controlled Chaos"], 18: ["Tamed Surge"] },
      },
    },
  },
  "Warlock": {
    source: "SRD 5.2.1",
    hitDie: 8,
    saves: ["wis", "cha"],
    suggested: [8, 14, 13, 12, 10, 15],
    skillCount: 2,
    skills: ["Arcana", "Deception", "History", "Intimidation", "Investigation", "Nature", "Religion"],
    weapons: "Simple weapons",
    armor: ["light"],
    spells: {
      ability: "cha",
      slots: "pact",
      cantrips: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
      prepared: [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15],
    },
    gear: [
      {
        items: [
          ["Leather Armor", 1],
          ["Sickle", 1],
          ["Dagger", 2],
          ["Arcane Focus (orb)", 1],
          ["Book (occult lore)", 1],
          ["Scholar's Pack", 1],
        ],
        gold: 15,
      },
      { items: [], gold: 100 },
    ],
    features: {
      1: ["Eldritch Invocations", "Pact Magic"],
      2: ["Magical Cunning"],
      4: ["Ability Score Improvement"],
      8: ["Ability Score Improvement"],
      9: ["Contact Patron"],
      11: ["Mystic Arcanum (level 6 spell)"],
      12: ["Ability Score Improvement"],
      13: ["Mystic Arcanum (level 7 spell)"],
      15: ["Mystic Arcanum (level 8 spell)"],
      16: ["Ability Score Improvement"],
      17: ["Mystic Arcanum (level 9 spell)"],
      19: ["Epic Boon"],
      20: ["Eldritch Master"],
    },
    resources: [
      {
        name: "Magical Cunning",
        uses: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        shortRest: 0,
        longRest: "all",
      },
      {
        name: "Contact Patron",
        uses: [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        shortRest: 0,
        longRest: "all",
      },
      {
        name: "Mystic Arcanum (level 6 spell)",
        uses: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        shortRest: 0,
        longRest: "all",
      },
      {
        name: "Mystic Arcanum (level 7 spell)",
        uses: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1],
        shortRest: 0,
        longRest: "all",
      },
      {
        name: "Mystic Arcanum (level 8 spell)",
        uses: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1],
        shortRest: 0,
        longRest: "all",
      },
      {
        name: "Mystic Arcanum (level 9 spell)",
        uses: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1],
        shortRest: 0,
        longRest: "all",
      },
    ],
    scales: { "Eldritch Invocations": [1, 3, 3, 3, 5, 5, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 9, 10, 10, 10] },
    subclassLevels: [3, 6, 10, 14],
    subclasses: {
      "Archfey Patron": {
        source: "Player's Handbook",
        features: {
          3: ["Archfey Spells", "Steps of the Fey"],
          6: ["Misty Escape"],
          10: ["Beguiling Defenses"],
          14: ["Bewitching Magic"],
        },
      },
      "Celestial Patron": {
        source: "Player's Handbook",
        features: {
          3: ["Celestial Spells", "Healing Light"],
          6: ["Radiant Soul"],
          10: ["Celestial Resilience"],
          14: ["Searing Vengeance"],
        },
      },
      "Fiend Patron": {
        source: "SRD 5.2.1",
        features: {
          3: ["Dark One's Blessing", "Fiend Spells"],
          6: ["Dark One's Own Luck"],
          10: ["Fiendish Resilience"],
          14: ["Hurl Through Hell"],
        },
      },
      "Great Old One Patron": {
        source: "Player's Handbook",
        features: {
          3: ["Awakened Mind", "Great Old One Spells", "Psychic Spells"],
          6: ["Clairvoyant Combatant"],
          10: ["Eldritch Hex", "Thought Shield"],
          14: ["Create Thrall"],
        },
      },
      "Undead Patron": {
        source: "Ravenloft: The Horrors Within",
        features: { 3: ["Form of Dread", "Undead Spells"], 6: ["Grave Touched"], 10: ["Necrotic Husk"], 14: ["Superior Dread"] },
      },
      "Vestige Patron": {
        source: "Arcana Unleashed",
        features: {
          3: ["Vestige Companion", "Vestige Spells"],
          6: ["Vestige Power"],
          10: ["Vestige Recovery"],
          14: ["Semblance of Life"],
        },
      },
    },
  },
  "Wizard": {
    source: "SRD 5.2.1",
    hitDie: 6,
    saves: ["int", "wis"],
    suggested: [8, 12, 13, 15, 14, 10],
    skillCount: 2,
    skills: ["Arcana", "History", "Insight", "Investigation", "Medicine", "Nature", "Religion"],
    weapons: "Simple weapons",
    armor: [],
    spells: {
      ability: "int",
      slots: "full",
      cantrips: [3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
      prepared: [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 18, 19, 21, 22, 23, 24, 25],
    },
    gear: [
      {
        items: [["Dagger", 2], ["Arcane Focus (Quarterstaff)", 1], ["Robe", 1], ["Spellbook", 1], ["Scholar's Pack", 1]],
        gold: 5,
      },
      { items: [], gold: 55 },
    ],
    features: {
      1: ["Spellcasting", "Ritual Adept", "Arcane Recovery"],
      2: ["Scholar"],
      4: ["Ability Score Improvement"],
      5: ["Memorize Spell"],
      8: ["Ability Score Improvement"],
      12: ["Ability Score Improvement"],
      16: ["Ability Score Improvement"],
      18: ["Spell Mastery"],
      19: ["Epic Boon"],
      20: ["Signature Spells"],
    },
    resources: [
      {
        name: "Arcane Recovery",
        uses: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        shortRest: 0,
        longRest: "all",
      },
      {
        name: "Signature Spells",
        uses: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2],
        shortRest: "all",
        longRest: "all",
      },
    ],
    scales: {},
    subclassLevels: [3, 6, 10, 14],
    subclasses: {
      "Abjurer": {
        source: "Player's Handbook",
        features: {
          3: ["Abjuration Savant", "Arcane Ward"],
          6: ["Projected Ward"],
          10: ["Spell Breaker"],
          14: ["Spell Resistance"],
        },
      },
      "Bladesinger": {
        source: "Heroes of Faerun",
        features: {
          3: ["Bladesong", "Training in War and Song"],
          6: ["Extra Attack"],
          10: ["Song of Defense"],
          14: ["Song of Victory"],
        },
      },
      "Conjurer": {
        source: "Arcana Unleashed",
        features: {
          3: ["Benign Transposition", "Conjuration Savant"],
          6: ["Distant Transposition", "Durable Summons"],
          10: ["Focused Conjuration"],
          14: ["Splintered Summons"],
        },
      },
      "Diviner": {
        source: "Player's Handbook",
        features: {
          3: ["Divination Savant", "Portent"],
          6: ["Expert Divination"],
          10: ["The Third Eye"],
          14: ["Greater Portent"],
        },
      },
      "Enchanter": {
        source: "Arcana Unleashed",
        features: {
          3: ["Enchanting Conversationalist", "Enchantment Savant", "Hypnotic Presence"],
          6: ["Split Enchantment"],
          10: ["Instinctive Charm"],
          14: ["Alter Memories"],
        },
      },
      "Evoker": {
        source: "SRD 5.2.1",
        features: {
          3: ["Evocation Savant", "Potent Cantrip"],
          6: ["Sculpt Spells"],
          10: ["Empowered Evocation"],
          14: ["Overchannel"],
        },
      },
      "Illusionist": {
        source: "Player's Handbook",
        features: {
          3: ["Illusion Savant", "Improved Illusions"],
          6: ["Phantasmal Creatures"],
          10: ["Illusory Self"],
          14: ["Illusory Reality"],
        },
      },
      "Necromancer": {
        source: "Arcana Unleashed",
        features: {
          3: ["Necromancy Savant", "Necromancy Spellbook"],
          6: ["Grave Power", "Undead Thralls"],
          10: ["Harvest Undead"],
          14: ["Death's Master"],
        },
      },
      "Transmuter": {
        source: "Arcana Unleashed",
        features: {
          3: ["Transmutation Savant", "Transmuter's Stone", "Wondrous Alteration"],
          6: ["Empowered Transmutation"],
          10: ["Potent Stone", "Shape-Shifter"],
          14: ["Master Transmuter"],
        },
      },
    },
  },
};
