// All equipment you can buy: weapons, armor, tools, adventuring gear, mounts,
// vehicles and services. Magic items have their own file, magic-items.js.
//
// "cost" is written as in the rules ("15 GP"). "weight" is in pounds: 0 means too
// light to count, null means it varies.
//
// Example: RULES.weapons["Longsword"].damage

// "properties" and "mastery" are explained in the two lists below the weapons.
window.RULES.weapons = {
  "Club": { type: "simple", ranged: false, damage: "1d4", kind: "bludgeoning", properties: "Light", mastery: "Slow", cost: "1 SP", weight: 2 },
  "Dagger": { type: "simple", ranged: false, damage: "1d4", kind: "piercing", properties: "Finesse, Light, Thrown (Range 20/60)", mastery: "Nick", cost: "2 GP", weight: 1 },
  "Greatclub": { type: "simple", ranged: false, damage: "1d8", kind: "bludgeoning", properties: "Two-Handed", mastery: "Push", cost: "2 SP", weight: 10 },
  "Handaxe": { type: "simple", ranged: false, damage: "1d6", kind: "slashing", properties: "Light, Thrown (Range 20/60)", mastery: "Vex", cost: "5 GP", weight: 2 },
  "Javelin": { type: "simple", ranged: false, damage: "1d6", kind: "piercing", properties: "Thrown (Range 30/120)", mastery: "Slow", cost: "5 SP", weight: 2 },
  "Light Hammer": { type: "simple", ranged: false, damage: "1d4", kind: "bludgeoning", properties: "Light, Thrown (Range 20/60)", mastery: "Nick", cost: "2 GP", weight: 2 },
  "Mace": { type: "simple", ranged: false, damage: "1d6", kind: "bludgeoning", properties: "", mastery: "Sap", cost: "5 GP", weight: 4 },
  "Quarterstaff": { type: "simple", ranged: false, damage: "1d6", kind: "bludgeoning", properties: "Versatile (1d8)", mastery: "Topple", cost: "2 SP", weight: 4 },
  "Sickle": { type: "simple", ranged: false, damage: "1d4", kind: "slashing", properties: "Light", mastery: "Nick", cost: "1 GP", weight: 2 },
  "Spear": { type: "simple", ranged: false, damage: "1d6", kind: "piercing", properties: "Thrown (Range 20/60), Versatile (1d8)", mastery: "Sap", cost: "1 GP", weight: 3 },
  "Dart": { type: "simple", ranged: true, damage: "1d4", kind: "piercing", properties: "Finesse, Thrown (Range 20/60)", mastery: "Vex", cost: "5 CP", weight: 0.25 },
  "Light Crossbow": { type: "simple", ranged: true, damage: "1d8", kind: "piercing", properties: "Ammunition (Range 80/320; Bolt), Loading, Two-Handed", mastery: "Slow", cost: "25 GP", weight: 5 },
  "Shortbow": { type: "simple", ranged: true, damage: "1d6", kind: "piercing", properties: "Ammunition (Range 80/320; Arrow), Two-Handed", mastery: "Vex", cost: "25 GP", weight: 2 },
  "Sling": { type: "simple", ranged: true, damage: "1d4", kind: "bludgeoning", properties: "Ammunition (Range 30/120; Bullet)", mastery: "Slow", cost: "1 SP", weight: 0 },
  "Battleaxe": { type: "martial", ranged: false, damage: "1d8", kind: "slashing", properties: "Versatile (1d10)", mastery: "Topple", cost: "10 GP", weight: 4 },
  "Flail": { type: "martial", ranged: false, damage: "1d8", kind: "bludgeoning", properties: "", mastery: "Sap", cost: "10 GP", weight: 2 },
  "Glaive": { type: "martial", ranged: false, damage: "1d10", kind: "slashing", properties: "Heavy, Reach, Two-Handed", mastery: "Graze", cost: "20 GP", weight: 6 },
  "Greataxe": { type: "martial", ranged: false, damage: "1d12", kind: "slashing", properties: "Heavy, Two-Handed", mastery: "Cleave", cost: "30 GP", weight: 7 },
  "Greatsword": { type: "martial", ranged: false, damage: "2d6", kind: "slashing", properties: "Heavy, Two-Handed", mastery: "Graze", cost: "50 GP", weight: 6 },
  "Halberd": { type: "martial", ranged: false, damage: "1d10", kind: "slashing", properties: "Heavy, Reach, Two-Handed", mastery: "Cleave", cost: "20 GP", weight: 6 },
  "Lance": { type: "martial", ranged: false, damage: "1d10", kind: "piercing", properties: "Heavy, Reach, Two-Handed (unless mounted)", mastery: "Topple", cost: "10 GP", weight: 6 },
  "Longsword": { type: "martial", ranged: false, damage: "1d8", kind: "slashing", properties: "Versatile (1d10)", mastery: "Sap", cost: "15 GP", weight: 3 },
  "Maul": { type: "martial", ranged: false, damage: "2d6", kind: "bludgeoning", properties: "Heavy, Two-Handed", mastery: "Topple", cost: "10 GP", weight: 10 },
  "Morningstar": { type: "martial", ranged: false, damage: "1d8", kind: "piercing", properties: "", mastery: "Sap", cost: "15 GP", weight: 4 },
  "Pike": { type: "martial", ranged: false, damage: "1d10", kind: "piercing", properties: "Heavy, Reach, Two-Handed", mastery: "Push", cost: "5 GP", weight: 18 },
  "Rapier": { type: "martial", ranged: false, damage: "1d8", kind: "piercing", properties: "Finesse", mastery: "Vex", cost: "25 GP", weight: 2 },
  "Scimitar": { type: "martial", ranged: false, damage: "1d6", kind: "slashing", properties: "Finesse, Light", mastery: "Nick", cost: "25 GP", weight: 3 },
  "Shortsword": { type: "martial", ranged: false, damage: "1d6", kind: "piercing", properties: "Finesse, Light", mastery: "Vex", cost: "10 GP", weight: 2 },
  "Trident": { type: "martial", ranged: false, damage: "1d8", kind: "piercing", properties: "Thrown (Range 20/60), Versatile (1d10)", mastery: "Topple", cost: "5 GP", weight: 4 },
  "Warhammer": { type: "martial", ranged: false, damage: "1d8", kind: "bludgeoning", properties: "Versatile (1d10)", mastery: "Push", cost: "15 GP", weight: 5 },
  "War Pick": { type: "martial", ranged: false, damage: "1d8", kind: "piercing", properties: "Versatile (1d10)", mastery: "Sap", cost: "5 GP", weight: 2 },
  "Whip": { type: "martial", ranged: false, damage: "1d4", kind: "slashing", properties: "Finesse, Reach", mastery: "Slow", cost: "2 GP", weight: 3 },
  "Blowgun": { type: "martial", ranged: true, damage: "1", kind: "piercing", properties: "Ammunition (Range 25/100; Needle), Loading", mastery: "Vex", cost: "10 GP", weight: 1 },
  "Hand Crossbow": { type: "martial", ranged: true, damage: "1d6", kind: "piercing", properties: "Ammunition (Range 30/120; Bolt), Light, Loading", mastery: "Vex", cost: "75 GP", weight: 3 },
  "Heavy Crossbow": { type: "martial", ranged: true, damage: "1d10", kind: "piercing", properties: "Ammunition (Range 100/400; Bolt), Heavy, Loading, Two-Handed", mastery: "Push", cost: "50 GP", weight: 18 },
  "Longbow": { type: "martial", ranged: true, damage: "1d8", kind: "piercing", properties: "Ammunition (Range 150/600; Arrow), Heavy, Two-Handed", mastery: "Slow", cost: "50 GP", weight: 2 },
  "Musket": { type: "martial", ranged: true, damage: "1d12", kind: "piercing", properties: "Ammunition (Range 40/120; Bullet), Loading, Two-Handed", mastery: "Slow", cost: "500 GP", weight: 10 },
  "Pistol": { type: "martial", ranged: true, damage: "1d10", kind: "piercing", properties: "Ammunition (Range 30/90; Bullet), Loading", mastery: "Vex", cost: "250 GP", weight: 3 },
};

window.RULES.weaponProperties = {
  "Ammunition": ["You can use a weapon that has the Ammunition property to make a ranged attack only if you have ammunition to fire from it. The type of ammunition required is specified with the weapon's range. Each attack expends one piece of ammunition. Drawing the ammunition is part of the attack (you need a free hand to load a one-handed weapon). After a fight, you can spend 1 minute to recover half the ammunition (round down) you used in the fight; the rest is lost."],
  "Finesse": ["When making an attack with a Finesse weapon, use your choice of your Strength or Dexterity modifier for the attack and damage rolls. You must use the same modifier for both rolls."],
  "Heavy": ["You have Disadvantage on attack rolls with a Heavy weapon if it's a Melee weapon and your Strength score isn't at least 13 or if it's a Ranged weapon and your Dexterity score isn't at least 13."],
  "Light": ["When you take the Attack action on your turn and attack with a Light weapon, you can make one extra attack as a Bonus Action later on the same turn.", "That extra attack must be made with a different Light weapon, and you don't add your ability modifier to the extra attack's damage unless that modifier is negative. For example, you can attack with a Shortsword in one hand and a Dagger in the other using the Attack action and a Bonus Action, but you don't add your Strength or Dexterity modifier to the damage roll of the Bonus Action unless that modifier is negative."],
  "Loading": ["You can fire only one piece of ammunition from a Loading weapon when you use an action, a Bonus Action, or a Reaction to fire it, regardless of the number of attacks you can normally make."],
  "Range": ["A Range weapon has a range in parentheses after the Ammunition or Thrown property. The range lists two numbers. The first is the weapon's normal range in feet, and the second is the weapon's long range. When attacking a target beyond normal range, you have Disadvantage on the attack roll. You can't attack a target beyond the long range."],
  "Reach": ["A Reach weapon adds 5 feet to your reach when you attack with it, as well as when determining your reach for Opportunity Attacks with it."],
  "Thrown": ["If a weapon has the Thrown property, you can throw the weapon to make a ranged attack, and you can draw that weapon as part of the attack. If the weapon is a Melee weapon, use the same ability modifier for the attack and damage rolls that you use for a melee attack with that weapon."],
  "Two-Handed": ["A Two-Handed weapon requires two hands when you attack with it."],
  "Versatile": ["A Versatile weapon can be used with one or two hands. A damage value in parentheses appears with the property. The weapon deals that damage when used with two hands to make a melee attack."],
};

window.RULES.masteries = {
  "Cleave": ["If you hit a creature with a melee attack roll using this weapon, you can make a melee attack roll with the weapon against a second creature within 5 feet of the first that is also within your reach. On a hit, the second creature takes the weapon's damage, but don't add your ability modifier to that damage unless that modifier is negative. You can make this extra attack only once per turn."],
  "Graze": ["If your attack roll with this weapon misses a creature, you can deal damage to that creature equal to the ability modifier you used to make the attack roll. This damage is the same type dealt by the weapon, and the damage can be increased only by increasing the ability modifier."],
  "Nick": ["When you make the extra attack of the Light property, you can make it as part of the Attack action instead of as a Bonus Action. You can make this extra attack only once per turn."],
  "Push": ["If you hit a creature with this weapon, you can push the creature up to 10 feet straight away from yourself if it is Large or smaller."],
  "Sap": ["If you hit a creature with this weapon, that creature has Disadvantage on its next attack roll before the start of your next turn."],
  "Slow": ["If you hit a creature with this weapon and deal damage to it, you can reduce its Speed by 10 feet until the start of your next turn. If the creature is hit more than once by weapons that have this property, the Speed reduction doesn't exceed 10 feet."],
  "Topple": ["If you hit a creature with this weapon, you can force the creature to make a Constitution saving throw (DC 8 plus the ability modifier used to make the attack roll and your Proficiency Bonus). On a failed save, the creature has the Prone condition."],
  "Vex": ["If you hit a creature with this weapon and deal damage to the creature, you have Advantage on your next attack roll against that creature before the end of your next turn."],
};

// "ac" is the Armor Class before Dexterity (a Shield adds it). "noisy" armor gives
// Disadvantage on Stealth checks. "strength" is the score needed to keep your Speed.
window.RULES.armor = {
  "Padded Armor": { type: "light", ac: 11, noisy: true, cost: "5 GP", weight: 8 },
  "Leather Armor": { type: "light", ac: 11, cost: "10 GP", weight: 10 },
  "Studded Leather Armor": { type: "light", ac: 12, cost: "45 GP", weight: 13 },
  "Hide Armor": { type: "medium", ac: 12, cost: "10 GP", weight: 12 },
  "Chain Shirt": { type: "medium", ac: 13, cost: "50 GP", weight: 20 },
  "Scale Mail": { type: "medium", ac: 14, noisy: true, cost: "50 GP", weight: 45 },
  "Breastplate": { type: "medium", ac: 14, cost: "400 GP", weight: 20 },
  "Half Plate Armor": { type: "medium", ac: 15, noisy: true, cost: "750 GP", weight: 40 },
  "Ring Mail": { type: "heavy", ac: 14, noisy: true, cost: "30 GP", weight: 40 },
  "Chain Mail": { type: "heavy", ac: 16, strength: 13, noisy: true, cost: "75 GP", weight: 55 },
  "Splint Armor": { type: "heavy", ac: 17, strength: 15, noisy: true, cost: "200 GP", weight: 60 },
  "Plate Armor": { type: "heavy", ac: 18, strength: 15, noisy: true, cost: "1,500 GP", weight: 65 },
  "Shield": { type: "shield", ac: 2, cost: "10 GP", weight: 6 },
};

// "use" is what you can do with the Utilize action, "craft" what you can make.
window.RULES.tools = {
  "Alchemist's Supplies": {
    group: "Artisan's Tools",
    ability: "int",
    cost: "50 GP",
    weight: 8,
    use: "Identify a substance (DC 15), or start a fire (DC 15)",
    craft: "Acid, Alchemist's Fire, Component Pouch, Oil, Paper, Perfume",
  },
  "Brewer's Supplies": { group: "Artisan's Tools", ability: "int", cost: "20 GP", weight: 9, use: "Detect poisoned drink (DC 15), or identify alcohol (DC 10)", craft: "Antitoxin" },
  "Calligrapher's Supplies": { group: "Artisan's Tools", ability: "dex", cost: "10 GP", weight: 5, use: "Write text with impressive flourishes that guard against forgery (DC 15)", craft: "Ink, Spell Scroll" },
  "Carpenter's Tools": {
    group: "Artisan's Tools",
    ability: "str",
    cost: "8 GP",
    weight: 6,
    use: "Seal or pry open a door or container (DC 20)",
    craft: "Club, Greatclub, Quarterstaff, Barrel, Chest, Ladder, Pole, Portable Ram, Torch",
  },
  "Cartographer's Tools": { group: "Artisan's Tools", ability: "wis", cost: "15 GP", weight: 6, use: "Draft a map of a small area (DC 15)", craft: "Map" },
  "Cobbler's Tools": {
    group: "Artisan's Tools",
    ability: "dex",
    cost: "5 GP",
    weight: 5,
    use: "Modify footwear to give Advantage on the wearer's next Dexterity (Acrobatics) check (DC 10)",
    craft: "Climber's Kit",
  },
  "Cook's Utensils": { group: "Artisan's Tools", ability: "wis", cost: "1 GP", weight: 8, use: "Improve food's flavor (DC 10), or detect spoiled or poisoned food (DC 15)", craft: "Rations" },
  "Glassblower's Tools": {
    group: "Artisan's Tools",
    ability: "int",
    cost: "30 GP",
    weight: 5,
    use: "Discern what a glass object held in the past 24 hours (DC 15)",
    craft: "Glass Bottle, Magnifying Glass, Spyglass, Vial",
  },
  "Jeweler's Tools": { group: "Artisan's Tools", ability: "int", cost: "25 GP", weight: 2, use: "Discern a gem's value (DC 15)", craft: "Arcane Focus, Holy Symbol" },
  "Leatherworker's Tools": {
    group: "Artisan's Tools",
    ability: "dex",
    cost: "5 GP",
    weight: 5,
    use: "Add a design to a leather item (DC 10)",
    craft: "Sling, Whip, Hide Armor, Leather Armor, Studded Leather Armor, Backpack, Crossbow Bolt Case, Map or Scroll Case, Parchment, Pouch, Quiver, Waterskin",
  },
  "Mason's Tools": { group: "Artisan's Tools", ability: "str", cost: "10 GP", weight: 8, use: "Chisel a symbol or hole in stone (DC 10)", craft: "Block and Tackle" },
  "Painter's Supplies": { group: "Artisan's Tools", ability: "wis", cost: "10 GP", weight: 5, use: "Paint a recognizable image of something you've seen (DC 10)", craft: "Druidic Focus, Holy Symbol" },
  "Potter's Tools": { group: "Artisan's Tools", ability: "int", cost: "10 GP", weight: 3, use: "Discern what a ceramic object held in the past 24 hours (DC 15)", craft: "Jug, Lamp" },
  "Smith's Tools": {
    group: "Artisan's Tools",
    ability: "str",
    cost: "20 GP",
    weight: 8,
    use: "Pry open a door or container (DC 20)",
    craft: "Any Melee weapon (except Club, Greatclub, Quarterstaff, and Whip), Medium armor (except Hide), Heavy armor, Ball Bearings, Bucket, Caltrops, Chain, Crowbar, Firearm Bullets, Grappling Hook, Iron Pot, Iron Spikes, Sling Bullets",
  },
  "Tinker's Tools": {
    group: "Artisan's Tools",
    ability: "dex",
    cost: "50 GP",
    weight: 10,
    use: "Assemble a Tiny item composed of scrap, which falls apart in 1 minute (DC 20)",
    craft: "Musket, Pistol, Bell, Bullseye Lantern, Flask, Hooded Lantern, Hunting Trap, Lock, Manacles, Mirror, Shovel, Signal Whistle, Tinderbox",
  },
  "Weaver's Tools": {
    group: "Artisan's Tools",
    ability: "dex",
    cost: "1 GP",
    weight: 5,
    use: "Mend a tear in clothing (DC 10), or sew a Tiny design (DC 10)",
    craft: "Padded Armor, Basket, Bedroll, Blanket, Fine Clothes, Net, Robe, Rope, Sack, String, Tent, Traveler's Clothes",
  },
  "Woodcarver's Tools": {
    group: "Artisan's Tools",
    ability: "dex",
    cost: "1 GP",
    weight: 5,
    use: "Carve a pattern in wood (DC 10)",
    craft: "Club, Greatclub, Quarterstaff, Ranged weapons (except Pistol, Musket, and Sling), Arcane Focus, Arrows, Bolts, Druidic Focus, Ink Pen, Needles",
  },
  "Disguise Kit": { group: "Other", ability: "cha", cost: "25 GP", weight: 3, use: "Apply makeup (DC 10)", craft: "Costume" },
  "Forgery Kit": { group: "Other", ability: "dex", cost: "15 GP", weight: 5, use: "Mimic 10 or fewer words of someone else's handwriting (DC 15), or duplicate a wax seal (DC 20)" },
  "Gaming Set": {
    group: "Other",
    ability: "wis",
    cost: "Varies",
    weight: 0,
    use: "Discern whether someone is cheating (DC 10), or win the game (DC 20)",
    variants: "Dice (1 SP), dragonchess (1 GP), playing cards (5 SP), three-dragon ante (1 GP)",
  },
  "Herbalism Kit": { group: "Other", ability: "int", cost: "5 GP", weight: 3, use: "Identify a plant (DC 10)", craft: "Antitoxin, Candle, Healer's Kit, Potion of Healing" },
  "Musical Instrument": {
    group: "Other",
    ability: "cha",
    cost: "Varies",
    weight: null,
    use: "Play a known tune (DC 10), or improvise a song (DC 15)",
    variants: "Bagpipes (30 GP, 6 lb.), drum (6 GP, 3 lb.), dulcimer (25 GP, 10 lb.), flute (2 GP, 1 lb.), horn (3 GP, 2 lb.), lute (35 GP, 2 lb.), lyre (30 GP, 2 lb.), pan flute (12 GP, 2 lb.), shawm (2 GP, 1 lb.), viol (30 GP, 1 lb.)",
  },
  "Navigator's Tools": { group: "Other", ability: "wis", cost: "25 GP", weight: 2, use: "Plot a course (DC 10), or determine position by stargazing (DC 15)" },
  "Poisoner's Kit": { group: "Other", ability: "int", cost: "50 GP", weight: 2, use: "Detect a poisoned object (DC 10)", craft: "Basic Poison" },
  "Thieves' Tools": { group: "Other", ability: "dex", cost: "25 GP", weight: 1, use: "Pick a lock (DC 15), or disarm a trap (DC 15)" },
};

window.RULES.gear = {
  "Acid": {
    cost: "25 GP",
    weight: 1,
    text: [
      "When you take the Attack action, you can replace one of your attacks with throwing a vial of Acid. Target one creature or object you can see within 20 feet of yourself. The target must succeed on a Dexterity saving throw (DC 8 plus your Dexterity modifier and Proficiency Bonus) or take 2d6 Acid damage.",
    ],
  },
  "Alchemist's Fire": {
    cost: "50 GP",
    weight: 1,
    text: [
      "When you take the Attack action, you can replace one of your attacks with throwing a flask of Alchemist's Fire. Target one creature or object you can see within 20 feet of yourself. The target must succeed on a Dexterity saving throw (DC 8 plus your Dexterity modifier and Proficiency Bonus) or take 1d4 Fire damage and start burning (see \"Rules Glossary\").",
    ],
  },
  "Ammunition": {
    cost: "Varies",
    weight: null,
    text: [
      "Ammunition is required by a weapon that has the Ammunition property. A weapon's description specifies the type of ammunition used by the weapon.",
      "The Ammunition table lists the different types and the amount you get when you buy them. The table also lists the item that is typically used to store each type; storage must be bought separately.",
    ],
  },
  "Antitoxin": {
    cost: "50 GP",
    weight: 0,
    text: [
      "As a Bonus Action, you can drink a vial of Antitoxin to gain Advantage on saving throws to avoid or end the Poisoned condition for 1 hour.",
    ],
  },
  "Arcane Focus": {
    cost: "Varies",
    weight: null,
    text: [
      "An Arcane Focus takes one of the forms in the Arcane Focuses table and is bejeweled or carved to channel arcane magic. A Sorcerer, Warlock, or Wizard can use such an item as a Spellcasting Focus.",
    ],
  },
  "Backpack": {
    cost: "2 GP",
    weight: 5,
    text: [
      "A Backpack holds up to 30 pounds within 1 cubic foot. It can also serve as a saddlebag.",
    ],
  },
  "Ball Bearings": {
    cost: "1 GP",
    weight: 2,
    text: [
      "As a Utilize action, you can spill Ball Bearings from their pouch. They spread to cover a level, 10-footsquare area within 10 feet of yourself. A creature that enters this area for the first time on a turn must succeed on a DC 10 Dexterity saving throw or have the Prone condition. It takes 10 minutes to recover the Ball Bearings.",
    ],
  },
  "Barrel": { cost: "2 GP", weight: 70, text: ["A Barrel holds up to 40 gallons of liquid or up to 4 cubic feet of dry goods."] },
  "Basic Poison": {
    cost: "100 GP",
    weight: 0,
    text: [
      "As a Bonus Action, you can use a vial of Basic Poison to coat one weapon or up to three pieces of ammunition. A creature that takes Piercing or Slashing damage from the poisoned weapon or ammunition takes an extra 1d4 Poison damage. Once applied, the poison retains potency for 1 minute or until its damage is dealt, whichever comes first.",
    ],
  },
  "Basket": { cost: "4 SP", weight: 2, text: ["A Basket holds up to 40 pounds within 2 cubic feet."] },
  "Bedroll": {
    cost: "1 GP",
    weight: 7,
    text: [
      "A Bedroll sleeps one Small or Medium creature. While in a Bedroll, you automatically succeed on saving throws against extreme cold (see \"Gameplay Toolbox\").",
    ],
  },
  "Bell": {
    cost: "1 GP",
    weight: 0,
    text: [
      "When rung as a Utilize action, a Bell produces a sound that can be heard up to 60 feet away.",
    ],
  },
  "Blanket": {
    cost: "5 SP",
    weight: 3,
    text: [
      "While wrapped in a blanket, you have Advantage on saving throws against extreme cold (see \"Gameplay Toolbox\").",
    ],
  },
  "Block and Tackle": {
    cost: "1 GP",
    weight: 5,
    text: [
      "A Block and Tackle allows you to hoist up to four times the weight you can normally lift.",
    ],
  },
  "Book": {
    cost: "25 GP",
    weight: 5,
    text: [
      "A Book contains fiction or nonfiction. If you consult an accurate nonfiction Book about its topic, you gain a +5 bonus to Intelligence (Arcana, History, Nature, or Religion) checks you make about that topic.",
    ],
  },
  "Bucket": { cost: "5 CP", weight: 2, text: ["A Bucket holds up to half a cubic foot of contents."] },
  "Bullseye Lantern": {
    cost: "10 GP",
    weight: 2,
    text: [
      "A Bullseye Lantern burns Oil as fuel to cast Bright Light in a 60-foot Cone and Dim Light for an additional 60 feet.",
    ],
  },
  "Burglar's Pack": {
    cost: "16 GP",
    weight: 42,
    text: [
      "A Burglar's Pack contains the following items: Backpack, Ball Bearings, Bell, 10 Candles, Crowbar, Hooded Lantern, 7 flasks of Oil, 5 days of Rations, Rope, Tinderbox, and Waterskin.",
    ],
  },
  "Caltrops": {
    cost: "1 GP",
    weight: 2,
    text: [
      "As a Utilize action, you can spread Caltrops from their bag to cover a 5-foot-square area within 5 feet of yourself. A creature that enters this area for the first time on a turn must succeed on a DC 15 Dexterity saving throw or take 1 Piercing damage and have its Speed reduced to 0 until the start of its next turn. It takes 10 minutes to recover the Caltrops.",
    ],
  },
  "Candle": {
    cost: "1 CP",
    weight: 0,
    text: [
      "For 1 hour, a lit Candle sheds Bright Light in a 5-foot radius and Dim Light for an additional 5 feet.",
    ],
  },
  "Chain": {
    cost: "5 GP",
    weight: 10,
    text: [
      "As a Utilize action, you can wrap a Chain around an unwilling creature within 5 feet of yourself that has the Grappled, Incapacitated, or Restrained condition if you succeed on a DC 13 Strength (Athletics) check. If the creature's legs are bound, the creature has the Restrained condition until it escapes. Escaping the Chain requires the creature to make a successful DC 18 Dexterity (Acrobatics) check as an action. Bursting the Chain requires a successful DC 20 Strength (Athletics) check as an action.",
    ],
  },
  "Chest": { cost: "5 GP", weight: 25, text: ["A Chest holds up to 12 cubic feet of contents."] },
  "Climber's Kit": {
    cost: "25 GP",
    weight: 12,
    text: [
      "A Climber's Kit includes boot tips, gloves, pitons, and a harness. As a Utilize action, you can use the Climber's Kit to anchor yourself; when you do, you can't fall more than 25 feet from the anchor point, and you can't move more than 25 feet from there without undoing the anchor as a Bonus Action.",
    ],
  },
  "Component Pouch": {
    cost: "25 GP",
    weight: 2,
    text: [
      "A Component Pouch is watertight and filled with compartments that hold all the free Material components of your spells.",
    ],
  },
  "Costume": {
    cost: "5 GP",
    weight: 4,
    text: [
      "While wearing a Costume, you have Advantage on any ability check you make to impersonate the person or type of person it represents.",
    ],
  },
  "Crossbow Bolt Case": { cost: "1 GP", weight: 1, text: ["A Crossbow Bolt Case holds up to 20 Bolts."] },
  "Crowbar": {
    cost: "2 GP",
    weight: 5,
    text: [
      "Using a Crowbar gives you Advantage on Strength checks where the Crowbar's leverage can be applied.",
    ],
  },
  "Diplomat's Pack": {
    cost: "39 GP",
    weight: 39,
    text: [
      "A Diplomat's Pack contains the following items: Chest, Fine Clothes, Ink, 5 Ink Pens, Lamp, 2 Map or Scroll Cases, 4 flasks of Oil, 5 sheets of Paper, 5 sheets of Parchment, Perfume, and Tinderbox.",
    ],
  },
  "Druidic Focus": {
    cost: "Varies",
    weight: null,
    text: [
      "A Druidic Focus takes one of the forms in the Druidic Focuses table and is carved, tied with ribbon, or painted to channel primal magic. A Druid or Ranger can use such an object as a Spellcasting Focus.",
    ],
  },
  "Dungeoneer's Pack": {
    cost: "12 GP",
    weight: 55,
    text: [
      "A Dungeoneer's Pack contains the following items: Backpack, Caltrops, Crowbar, 2 flasks of Oil, 10 days of Rations, Rope, Tinderbox, 10 Torches, and Waterskin.",
    ],
  },
  "Entertainer's Pack": {
    cost: "40 GP",
    weight: 581,
    text: [
      "An Entertainer's Pack contains the following items: Backpack, Bedroll, Bell, Bullseye Lantern, 3 Costumes, Mirror, 8 flasks of Oil, 9 days of Rations, Tinderbox, and Waterskin.",
    ],
  },
  "Explorer's Pack": {
    cost: "10 GP",
    weight: 55,
    text: [
      "An Explorer's Pack contains the following items: Backpack, Bedroll, 2 flasks of Oil, 10 days of Rations, Rope, Tinderbox, 10 Torches, and Waterskin.",
    ],
  },
  "Fine Clothes": {
    cost: "15 GP",
    weight: 6,
    text: [
      "Fine Clothes are made of expensive fabrics and adorned with expertly crafted details. Some events and locations admit only people wearing these clothes.",
    ],
  },
  "Flask": { cost: "2 CP", weight: 1, text: ["A Flask holds up to 1 pint."] },
  "Glass Bottle": { cost: "2 GP", weight: 2, text: ["A Glass Bottle holds up to 11/2 pints."] },
  "Grappling Hook": {
    cost: "2 GP",
    weight: 4,
    text: [
      "As a Utilize action, you can throw the Grappling Hook at a railing, a ledge, or another catch within 50 feet of yourself, and the hook catches on if you succeed on a DC 13 Dexterity (Acrobatics) check. If you tied a Rope to the hook, you can then climb it.",
    ],
  },
  "Healer's Kit": {
    cost: "5 GP",
    weight: 3,
    text: [
      "A Healer's Kit has ten uses. As a Utilize action, you can expend one of its uses to stabilize an Unconscious creature that has 0 Hit Points without needing to make a Wisdom (Medicine) check.",
    ],
  },
  "Holy Symbol": {
    cost: "Varies",
    weight: null,
    text: [
      "A Holy Symbol takes one of the forms in the Holy Symbol table and is bejeweled or painted to channel divine magic. A Cleric or Paladin can use a Holy Symbol as a Spellcasting Focus.",
      "The table indicates whether a Holy Symbol needs to be held, worn, or borne on fabric (such as a tabard or banner) or a Shield.",
    ],
  },
  "Holy Water": {
    cost: "25 GP",
    weight: 1,
    text: [
      "When you take the Attack action, you can replace one of your attacks with throwing a flask of Holy Water. Target one creature you can see within 20 feet of yourself. The target must succeed on a Dexterity saving throw (DC 8 plus your Dexterity modifier and Proficiency Bonus) or take 2d8 Radiant damage if it is a Fiend or an Undead.",
    ],
  },
  "Hooded Lantern": {
    cost: "5 GP",
    weight: 2,
    text: [
      "A Hooded Lantern burns Oil as fuel to cast Bright Light in a 30-foot radius and Dim Light for an additional 30 feet. As a Bonus Action, you can lower the hood, reducing the light to Dim Light in a 5-foot radius, or raise it again.",
    ],
  },
  "Hunting Trap": {
    cost: "5 GP",
    weight: 25,
    text: [
      "As a Utilize action, you can set a Hunting Trap, which is a sawtooth steel ring that snaps shut when a creature steps on a pressure plate in the center.",
      "The trap is affixed by a heavy chain to an immobile object, such as a tree or a spike driven into the ground. A creature that steps on the plate must succeed on a DC 13 Dexterity saving throw or take 1d4 Piercing damage and have its Speed reduced to 0 until the start of its next turn. Thereafter, until the creature breaks free of the trap, its movement is limited by the length of the chain (typically 3 feet). A creature can use its action to make a DC 13 Strength (Athletics) check, freeing itself or another creature within its reach on a success. Each failed check deals 1 Piercing damage to the trapped creature.",
    ],
  },
  "Ink": {
    cost: "10 GP",
    weight: 0,
    text: [
      "Ink comes in a 1-ounce bottle, which provides enough ink to write about 500 pages.",
    ],
  },
  "Ink Pen": { cost: "2 CP", weight: 0, text: ["Using Ink, an Ink Pen is used to write or draw."] },
  "Iron Pot": { cost: "2 GP", weight: 10, text: ["An Iron Pot holds up to 1 gallon."] },
  "Iron Spikes": {
    cost: "1 GP",
    weight: 5,
    text: [
      "Iron Spikes come in bundles of ten. As a Utilize action, you can use a blunt object, such as a Light Hammer, to hammer a spike into wood, earth, or a similar material. You can do so to jam a door shut or to then tie a Rope or Chain to the Spike.",
    ],
  },
  "Jug": { cost: "2 CP", weight: 4, text: ["A Jug holds up to 1 gallon."] },
  "Ladder": { cost: "1 SP", weight: 25, text: ["A Ladder is 10 feet tall. You must climb to move up or down it."] },
  "Lamp": {
    cost: "5 SP",
    weight: 1,
    text: [
      "A Lamp burns Oil as fuel to cast Bright Light in a 15foot radius and Dim Light for an additional 30 feet.",
    ],
  },
  "Lock": {
    cost: "10 GP",
    weight: 1,
    text: [
      "A Lock comes with a key. Without the key, a creature can use Thieves' Tools to pick this Lock with a successful DC 15 Dexterity (Sleight of Hand) check.",
    ],
  },
  "Magnifying Glass": {
    cost: "100 GP",
    weight: 0,
    text: [
      "A Magnifying Glass grants Advantage on any ability check made to appraise or inspect a highly detailed item. Lighting a fire with a Magnifying Glass requires light as bright as sunlight to focus, tinder to ignite, and about 5 minutes for the fire to ignite.",
    ],
  },
  "Manacles": {
    cost: "2 GP",
    weight: 6,
    text: [
      "As a Utilize action, you can use Manacles to bind an unwilling Small or Medium creature within 5 feet of yourself that has the Grappled, Incapacitated, or Restrained condition if you succeed on a DC 13 Dexterity (Sleight of Hand) check. While bound, a creature has Disadvantage on attack rolls, and the creature is Restrained if the Manacles are attached to a chain or hook that is fixed in place. Escaping the Manacles requires a successful DC 20 Dexterity (Sleight of Hand) check as an action. Bursting them requires a successful DC 25 Strength (Athletics) check as an action.",
      "Each set of Manacles comes with a key. Without the key, a creature can use Thieves' Tools to pick the Manacles' lock with a successful DC 15 Dexterity (Sleight of Hand) check.",
    ],
  },
  "Map": {
    cost: "1 GP",
    weight: 0,
    text: [
      "If you consult an accurate Map, you gain a +5 bonus to Wisdom (Survival) checks you make to find your way in the place represented on it.",
    ],
  },
  "Map or Scroll Case": { cost: "1 GP", weight: 1, text: ["A Map or Scroll Case holds up to 10 sheets of paper or 5 sheets of parchment."] },
  "Mirror": {
    cost: "5 GP",
    weight: 0.5,
    text: [
      "A handheld steel Mirror is useful for personal cosmetics but also for peeking around corners and reflecting light as a signal.",
    ],
  },
  "Net": {
    cost: "1 GP",
    weight: 3,
    text: [
      "When you take the Attack action, you can replace one of your attacks with throwing a Net. Target a creature you can see within 15 feet of yourself. The target must succeed on a Dexterity saving throw (DC 8 plus your Dexterity modifier and Proficiency Bonus) or have the Restrained condition until it escapes. The target succeeds automatically if it is Huge or larger.",
      "To escape, the target or a creature within 5 feet of it must take an action to make a DC 10 Strength (Athletics) check, freeing the Restrained creature on a success. Destroying the Net (AC 10; 5 HP; Immunity to Bludgeoning, Poison, and Psychic damage) also frees the target, ending the effect.",
    ],
  },
  "Oil": {
    cost: "1 SP",
    weight: 1,
    text: [
      "You can douse a creature, object, or space with Oil or use it as fuel, as detailed below.",
      "Dousing a Creature or an Object. When you take the Attack action, you can replace one of your attacks with throwing an Oil flask. Target one creature or object within 20 feet of yourself. The target must succeed on a Dexterity saving throw (DC 8 plus your Dexterity modifier and Proficiency Bonus) or be covered in oil. If the target takes Fire damage before the oil dries (after 1 minute), the target takes an extra 5 Fire damage from burning oil.",
      "Dousing a Space. You can take the Utilize action to pour an Oil flask on level ground to cover a 5-foot-square area within 5 feet of yourself. If lit, the oil burns until the end of the turn 2 rounds from when the oil was lit (or 12 seconds) and deals 5 Fire damage to any creature that enters the area or ends its turn there. A creature can take this damage only once per turn.",
      "Fuel. Oil serves as fuel for Lamps and Lanterns. Once lit, a flask of Oil burns for 6 hours in a Lamp or Lantern. That duration doesn't need to be consecutive; you can extinguish the burning Oil (as a Utilize action) and rekindle it again until it has burned for a total of 6 hours.",
    ],
  },
  "Paper": { cost: "2 SP", weight: 0, text: ["One sheet of Paper can hold about 250 handwritten words."] },
  "Parchment": { cost: "1 SP", weight: 0, text: ["One sheet of Parchment can hold about 250 handwritten words."] },
  "Perfume": {
    cost: "5 GP",
    weight: 0,
    text: [
      "Perfume comes in a 4-ounce vial. For 1 hour after applying Perfume to yourself, you have Advantage on Charisma (Persuasion) checks made to influence an Indifferent Humanoid within 5 feet of yourself.",
    ],
  },
  "Pole": {
    cost: "5 CP",
    weight: 7,
    text: [
      "A Pole is 10 feet long. You can use it to touch something up to 10 feet away. If you must make a Strength (Athletics) check as part of a High or Long Jump, you can use the Pole to vault, giving yourself Advantage on the check.",
    ],
  },
  "Portable Ram": {
    cost: "4 GP",
    weight: 35,
    text: [
      "You can use a Portable Ram to break down doors. When doing so, you gain a +4 bonus to the Strength check. One other character can help you use the ram, giving you Advantage on this check.",
    ],
  },
  "Potion of Healing": {
    cost: "50 GP",
    weight: 0.5,
    text: [
      "This potion is a magic item. As a Bonus Action, you can drink it or administer it to another creature within 5 feet of yourself. The creature that drinks the magical red fluid in this vial regains 2d4 + 2 Hit Points.",
    ],
  },
  "Pouch": { cost: "5 SP", weight: 1, text: ["A Pouch holds up to 6 pounds within one-fifth of a cubic foot."] },
  "Priest's Pack": {
    cost: "33 GP",
    weight: 29,
    text: [
      "A Priest's Pack contains the following items: Backpack, Blanket, Holy Water, Lamp, 7 days of Rations, Robe, and Tinderbox.",
    ],
  },
  "Quiver": { cost: "1 GP", weight: 1, text: ["A Quiver holds up to 20 Arrows."] },
  "Rations": {
    cost: "5 SP",
    weight: 2,
    text: [
      "Rations consist of travel-ready food, including jerky, dried fruit, hardtack, and nuts. See \"Malnutrition\" in \"Rules Glossary\" for the risks of not eating.",
    ],
  },
  "Robe": {
    cost: "1 GP",
    weight: 4,
    text: [
      "A Robe has vocational or ceremonial significance. Some events and locations admit only people wearing a Robe bearing certain colors or symbols.",
    ],
  },
  "Rope": {
    cost: "1 GP",
    weight: 5,
    text: [
      "As a Utilize action, you can tie a knot with Rope if you succeed on a DC 10 Dexterity (Sleight of Hand) check. The Rope can be burst with a successful DC 20 Strength (Athletics) check.",
      "You can bind an unwilling creature with the Rope only if the creature has the Grappled, Incapacitated, or Restrained condition. If the creature's legs are bound, the creature has the Restrained condition until it escapes. Escaping the Rope requires the creature to make a successful DC 15 Dexterity (Acrobatics) check as an action.",
    ],
  },
  "Sack": { cost: "1 CP", weight: 0.5, text: ["A Sack holds up to 30 pounds within 1 cubic foot."] },
  "Scholar's Pack": {
    cost: "40 GP",
    weight: 22,
    text: [
      "A Scholar's Pack contains the following items: Backpack, Book, Ink, Ink Pen, Lamp, 10 flasks of Oil, 10 sheets of Parchment, and Tinderbox.",
    ],
  },
  "Shovel": {
    cost: "2 GP",
    weight: 5,
    text: [
      "Working for 1 hour, you can use a Shovel to dig a hole that is 5 feet on each side in soil or similar material.",
    ],
  },
  "Signal Whistle": {
    cost: "5 CP",
    weight: 0,
    text: [
      "When blown as a Utilize action, a Signal Whistle produces a sound that can be heard up to 600 feet away.",
    ],
  },
  "Spell Scroll (Cantrip)": {
    cost: "30 GP",
    weight: 0,
    text: [
      "A Spell Scroll (Cantrip) or Spell Scroll (Level 1) is a magic item that bears the words of a cantrip or level 1 spell, respectively, determined by the scroll's creator. If the spell is on your class's spell list, you can read the scroll and cast the spell using its normal casting time and without providing any Material components.",
      "If the spell requires a saving throw or an attack roll, the spell save DC is 13, and the attack bonus is +5. The scroll disintegrates when the casting is completed.",
    ],
  },
  "Spell Scroll (Level 1)": {
    cost: "50 GP",
    weight: 0,
    text: [
      "A Spell Scroll (Cantrip) or Spell Scroll (Level 1) is a magic item that bears the words of a cantrip or level 1 spell, respectively, determined by the scroll's creator. If the spell is on your class's spell list, you can read the scroll and cast the spell using its normal casting time and without providing any Material components.",
      "If the spell requires a saving throw or an attack roll, the spell save DC is 13, and the attack bonus is +5. The scroll disintegrates when the casting is completed.",
    ],
  },
  "Spyglass": { cost: "1,000 GP", weight: 1, text: ["Objects viewed through a Spyglass are magnified to twice their size."] },
  "String": { cost: "1 SP", weight: 0, text: ["String is 10 feet long. You can tie a knot in it as a Utilize action."] },
  "Tent": { cost: "2 GP", weight: 20, text: ["A Tent sleeps up to two Small or Medium creatures."] },
  "Tinderbox": {
    cost: "5 SP",
    weight: 1,
    text: [
      "A Tinderbox is a small container holding flint, fire steel, and tinder (usually dry cloth soaked in light oil) used to kindle a fire. Using it to light a Candle, Lamp, Lantern, or Torch--or anything else with exposed fuel--takes a Bonus Action. Lighting any other fire takes 1 minute.",
    ],
  },
  "Torch": {
    cost: "1 CP",
    weight: 1,
    text: [
      "A Torch burns for 1 hour, casting Bright Light in a 20-foot radius and Dim Light for an additional 20 feet. When you take the Attack action, you can attack with the Torch, using it as a Simple Melee weapon. On a hit, the target takes 1 Fire damage.",
    ],
  },
  "Traveler's Clothes": {
    cost: "2 GP",
    weight: 4,
    text: [
      "Traveler's Clothes are resilient garments designed for travel in various environments.",
    ],
  },
  "Vial": { cost: "1 GP", weight: 0, text: ["A Vial holds up to 4 ounces."] },
  "Waterskin": {
    cost: "2 SP",
    weight: 5,
    text: [
      "A Waterskin holds up to 4 pints. If you don't drink sufficient water, you risk dehydration (see \"Rules Glossary\").",
    ],
  },
};

// "amount" is how many you get for the price.
window.RULES.ammunition = {
  "Arrows": { amount: 20, storage: "Quiver", cost: "1 GP", weight: 1 },
  "Bolts": { amount: 20, storage: "Case", cost: "1 GP", weight: 1.5 },
  "Firearm Bullets": { amount: 10, storage: "Pouch", cost: "3 GP", weight: 2 },
  "Needles": { amount: 50, storage: "Pouch", cost: "1 GP", weight: 1 },
  "Sling Bullets": { amount: 20, storage: "Pouch", cost: "4 CP", weight: 1.5 },
};

// What casters can hold to cast spells: Arcane Focus, Druidic Focus or Holy Symbol.
window.RULES.focuses = {
  arcane: {
    "Crystal": { cost: "10 GP", weight: 1 },
    "Orb": { cost: "20 GP", weight: 3 },
    "Rod": { cost: "10 GP", weight: 2 },
    "Staff (also a Quarterstaff)": { cost: "5 GP", weight: 4 },
    "Wand": { cost: "10 GP", weight: 1 },
  },
  druidic: {
    "Sprig of mistletoe": { cost: "1 GP", weight: 0 },
    "Wooden staff (also a Quarterstaff)": { cost: "5 GP", weight: 4 },
    "Yew wand": { cost: "10 GP", weight: 1 },
  },
  holy: {
    "Amulet (worn or held)": { cost: "5 GP", weight: 1 },
    "Emblem (borne on fabric or a Shield)": { cost: "5 GP", weight: 0 },
    "Reliquary (held)": { cost: "5 GP", weight: 2 },
  },
};

// "carries" is in pounds. An animal can pull five times as much.
window.RULES.mounts = {
  "Camel": { carries: 450, cost: "50 GP" },
  "Draft Horse": { carries: 540, cost: "50 GP" },
  "Elephant": { carries: 1320, cost: "200 GP" },
  "Mastiff": { carries: 195, cost: "25 GP" },
  "Mule": { carries: 420, cost: "8 GP" },
  "Pony": { carries: 225, cost: "30 GP" },
  "Riding Horse": { carries: 480, cost: "75 GP" },
  "Warhorse": { carries: 540, cost: "400 GP" },
};

// Saddles and vehicles pulled by animals. Armor for a mount costs four times the
// normal price and weighs twice as much.
window.RULES.tack = {
  "Carriage": { cost: "100 GP", weight: 600 },
  "Cart": { cost: "15 GP", weight: 200 },
  "Chariot": { cost: "250 GP", weight: 100 },
  "Exotic Saddle": { cost: "60 GP", weight: 40 },
  "Feed per day": { cost: "5 CP", weight: 10 },
  "Military Saddle": { cost: "20 GP", weight: 30 },
  "Riding Saddle": { cost: "10 GP", weight: 25 },
  "Sled": { cost: "20 GP", weight: 300 },
  "Stabling per day": { cost: "5 SP", weight: 0 },
  "Wagon": { cost: "35 GP", weight: 400 },
};

// Vehicles for water and air.
window.RULES.ships = {
  "Airship": { speed: "8 mph", crew: 10, passengers: 20, cargoTons: 1, ac: 13, hitPoints: 300, damageThreshold: 0, cost: "40,000 GP" },
  "Galley": { speed: "4 mph", crew: 80, passengers: 0, cargoTons: 150, ac: 15, hitPoints: 500, damageThreshold: 20, cost: "30,000 GP" },
  "Keelboat": { speed: "1 mph", crew: 1, passengers: 6, cargoTons: 0.5, ac: 15, hitPoints: 100, damageThreshold: 10, cost: "3,000 GP" },
  "Longship": { speed: "3 mph", crew: 40, passengers: 150, cargoTons: 10, ac: 15, hitPoints: 300, damageThreshold: 15, cost: "10,000 GP" },
  "Rowboat": { speed: "1.5 mph", crew: 1, passengers: 3, cargoTons: 0, ac: 11, hitPoints: 50, damageThreshold: 0, cost: "50 GP" },
  "Sailing Ship": { speed: "2 mph", crew: 20, passengers: 20, cargoTons: 100, ac: 15, hitPoints: 300, damageThreshold: 15, cost: "10,000 GP" },
  "Warship": { speed: "2.5 mph", crew: 60, passengers: 60, cargoTons: 200, ac: 15, hitPoints: 500, damageThreshold: 20, cost: "25,000 GP" },
};

// Things you pay for: living costs, food, a room, helpers and spellcasting.
window.RULES.services = {
  lifestyle: {
    "Wretched": {
      cost: "Free",
      text: [
        "You survive via chance and charity. You're often exposed to natural dangers as a result of sleeping outside.",
      ],
    },
    "Squalid": {
      cost: "1 SP per Day",
      text: [
        "You spend the bare minimum for your necessities. You might be exposed to unhealthy conditions and opportunistic criminals.",
      ],
    },
    "Poor": { cost: "2 SP per Day", text: ["You spend frugally for your necessities."] },
    "Modest": { cost: "1 GP per Day", text: ["You support yourself at an average level."] },
    "Comfortable": { cost: "2 GP per Day", text: ["You spend modestly for your necessities and enjoy a few luxuries."] },
    "Wealthy": { cost: "4 GP per Day", text: ["You're accustomed to the finer things in life and might have servants."] },
    "Aristocratic": {
      cost: "10 GP per Day",
      text: [
        "You pay for the best and might have a staff that supports your lifestyle. Others notice your wealth and might encourage you to share it, either legally or otherwise.",
      ],
    },
  },
  food: {
    "Ale (mug)": { cost: "4 CP" },
    "Bread (loaf)": { cost: "2 CP" },
    "Cheese (wedge)": { cost: "1 SP" },
  },
  inn: {
    "Squalid": { cost: "7 CP" },
    "Poor": { cost: "1 SP" },
    "Modest": { cost: "5 SP" },
    "Comfortable": { cost: "8 SP" },
    "Wealthy": { cost: "2 GP" },
    "Aristocratic": { cost: "4 GP" },
  },
  meal: {
    "Squalid": { cost: "1 CP" },
    "Poor": { cost: "2 CP" },
    "Modest": { cost: "1 SP" },
    "Comfortable": { cost: "2 SP" },
    "Wealthy": { cost: "3 SP" },
    "Aristocratic": { cost: "6 SP" },
  },
  wine: {
    "Common": { cost: "2 SP" },
    "Fine": { cost: "10 GP" },
  },
  hirelings: {
    "Skilled hireling": { cost: "2 GP per day" },
    "Untrained hireling": { cost: "2 SP per day" },
    "Messenger": { cost: "2 CP per mile" },
  },
  spellcasting: {
    "Cantrip": { where: "Village, town, or city", cost: "30 GP" },
    "Level 1": { where: "Village, town, or city", cost: "50 GP" },
    "Level 2": { where: "Village, town, or city", cost: "200 GP" },
    "Level 3": { where: "Town or city only", cost: "300 GP" },
    "Levels 4-5": { where: "Town or city only", cost: "2,000 GP" },
    "Levels 6-8": { where: "City only", cost: "20,000 GP" },
    "Level 9": { where: "City only", cost: "100,000 GP" },
  },
};
