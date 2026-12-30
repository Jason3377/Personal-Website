// Everything the Actions tab can list, next to the weapons.
//
// The short texts are written from the System Reference Document 5.2.1 (credit is
// at the bottom of the page). Don't paste in text from the Player's Handbook.
//
// An entry looks like this:
//   name     what it is called
//   feature  the class feature that gives it, only needed when that has another name
//   type     the subtab: "action", "bonus", "reaction" or "other"
//   text     what it does
//   badge    a number worth seeing at a glance, such as "DC 15" (optional)
//   uses     what it spends, shown as round buttons (optional): one of the class's
//            "resources" in data/classes.js, or else one of the POOLS below
//   when     only list it when this is true (optional)
// text, badge and when can be a function of "c", the numbers on the character
// sheet, so that they follow the character's level and abilities.
(function () {
  const { signed, byLevel } = window.CHARACTER;

  const skill = (c, name) => signed(c.skills.find((entry) => entry.name === name).bonus);
  const plus = (number) => (number < 0 ? " − " + -number : " + " + number); // after dice, as in "1d8 + 2"
  const atLeastOne = (number) => Math.max(1, number);
  const saveDC = (c, ability) => c.tune("featureDC", 8 + c.proficiency + c.mods[ability]);
  const spellDC = (c) => "DC " + c.spellcasting.dc;

  // ---------- Limited uses ----------

  // The uses that data/classes.js doesn't have, mostly of subclasses and species.
  // count: a number, or a function of "c". back: when the uses return.
  const LONG = "Back after a Long Rest.";
  const ANY = "Back after a Short or Long Rest.";
  const ONE = "One use back after a Short Rest, all after a Long Rest.";
  const POOLS = {
    "Intimidating Presence": { count: 1, back: "Back after a Long Rest, or by spending a use of Rage." },
    "Natural Recovery": { count: 1, back: LONG },
    "Wholeness of Body": { count: (c) => atLeastOne(c.mods.wis), back: LONG },
    "Holy Nimbus": { count: 1, back: "Back after a Long Rest, or by spending a level 5 spell slot." },
    "Dragon Wings": { count: 1, back: "Back after a Long Rest, or by spending 3 Sorcery Points." },
    "Dragon Companion": { count: 1, back: LONG },
    "Dark One's Own Luck": { count: (c) => atLeastOne(c.mods.cha), back: LONG },
    "Hurl Through Hell": { count: 1, back: "Back after a Long Rest, or by spending a Pact Magic slot." },
    "Breath Weapon": { count: (c) => c.proficiency, back: LONG },
    "Draconic Flight": { count: 1, back: LONG },
    "Stonecunning": { count: (c) => c.proficiency, back: LONG },
    "Giant Ancestry": { count: (c) => c.proficiency, back: LONG },
    "Large Form": { count: 1, back: LONG },
    "Adrenaline Rush": { count: (c) => c.proficiency, back: ANY },
    "Relentless Endurance": { count: 1, back: LONG },
  };

  // How many uses this character has, and when they return. Customizations count too.
  // "short" is what a Short Rest gives back: "all", a number, or 0.
  function findPool(c, name) {
    const pool = plainPool(c, name);
    return { ...pool, short: { [ANY]: "all", [ONE]: 1 }[pool.back] || 0, count: Math.max(0, c.tune("uses:" + name, pool.count)) };
  }

  function plainPool(c, name) {
    const job = window.RULES.classes[c.class];
    const subclass = job.subclasses[c.subclass];
    const resource = [...job.resources, ...(subclass?.resources || [])].find((entry) => entry.name === name);
    if (!resource) {
      const { count, back } = POOLS[name];
      return { count: typeof count === "function" ? count(c) : count, back };
    }
    // "uses" is a number for each level, or the ability whose modifier counts.
    const { uses, shortRest, shortRestFrom } = resource;
    const count = Array.isArray(uses) ? uses[c.level - 1] : atLeastOne(c.mods[uses]);
    const short = c.level >= shortRestFrom?.level ? shortRestFrom.gives : shortRest;
    return { count, back: short === "all" ? ANY : short ? ONE : LONG };
  }

  // ---------- What everyone can do ----------

  // How many attacks one Attack action gives.
  function attackCount(c) {
    const extra = ["Extra Attack", "Two Extra Attacks", "Three Extra Attacks"].findLastIndex((name) => c.features.has(name)) + 1;
    const count = atLeastOne(c.tune("attackCount", 1 + extra));
    return (["one", "two", "three", "four"][count - 1] || count) + (count === 1 ? " attack" : " attacks");
  }
  const lightWeapons = (c) => c.attacks.reduce((count, attack) => count + (attack.light ? attack.quantity : 0), 0);
  const carries = (c, name) => c.inventory.some((item) => item.name.trim().toLowerCase() === name.toLowerCase());

  const EVERYONE = [
    { name: "Attack", type: "action", text: (c) => "Make " + attackCount(c) + " with a weapon or an Unarmed Strike. With each attack you can draw or put away one weapon." },
    { name: "Dash", type: "action", text: (c) => "Move up to " + c.speed + " more feet this turn." },
    { name: "Disengage", type: "action", text: "Your movement doesn't provoke Opportunity Attacks for the rest of the turn." },
    { name: "Dodge", type: "action", text: "Until your next turn, attack rolls against you have Disadvantage if you can see the attacker, and you have Advantage on Dexterity saves. You lose this if you are Incapacitated or your Speed is 0." },
    { name: "Escape a grapple", type: "action", badge: (c) => "Athletics " + skill(c, "Athletics") + " or Acrobatics " + skill(c, "Acrobatics"), text: "Roll one of the two against the grapple's escape DC to end the Grappled condition." },
    { name: "Grapple", type: "action", badge: (c) => "DC " + c.unarmedDC, text: "In place of an attack: a creature within 5 feet makes a Strength or Dexterity save (its choice) or is Grappled. You need a free hand, and it can be at most one size larger than you. The DC to escape is the same." },
    { name: "Help", type: "action", text: "Give an ally Advantage on their next ability check with a skill or tool you are proficient in, or on their next attack roll against an enemy within 5 feet of you. It lasts until your next turn." },
    { name: "Hide", type: "action", badge: (c) => "DC 15, Stealth " + skill(c, "Stealth"), text: "Try this while Heavily Obscured or behind Three-Quarters or Total Cover, out of every enemy's sight. On a success you have the Invisible condition, and your roll is the DC to find you. Attacking, casting a spell with a Verbal component or making noise gives you away." },
    { name: "Influence", type: "action", badge: "DC 15 or higher", text: "Persuade, deceive, intimidate or amuse a creature with a Charisma check, or calm an animal with Animal Handling. If the creature's Intelligence score is higher than 15, that is the DC." },
    { name: "Magic", type: "action", text: "Cast a spell that takes an action, or use a magic item or feature that needs the Magic action." },
    { name: "Ready", type: "action", text: "Choose a trigger you can perceive and what you will do then: an action, or a move up to your Speed. When it happens, you can respond with your Reaction. A readied spell needs Concentration until you release it." },
    { name: "Search", type: "action", badge: (c) => "Perception " + skill(c, "Perception"), text: "Make a Wisdom check: Perception for hidden things, Insight for someone's state of mind, Medicine for an ailment or Survival for tracks and food." },
    { name: "Shove", type: "action", badge: (c) => "DC " + c.unarmedDC, text: "In place of an attack: a creature within 5 feet makes a Strength or Dexterity save (its choice), or you push it 5 feet away or knock it Prone. It can be at most one size larger than you." },
    { name: "Study", type: "action", badge: (c) => "Investigation " + skill(c, "Investigation"), text: "Make an Intelligence check to recall or work something out: Arcana, History, Investigation, Nature or Religion." },
    { name: "Utilize", type: "action", text: "Use an object that needs an action, or put on or take off a Shield." },

    { name: "Second Light weapon", type: "bonus", when: (c) => lightWeapons(c) > 1, text: "After you attack with a Light weapon as part of the Attack action, attack once with a different Light weapon. Don't add your ability modifier to its damage, unless that modifier is negative." },
    { name: "Potion of Healing", type: "bonus", when: (c) => carries(c, "Potion of Healing"), badge: "2d4 + 2", text: "Drink it, or give it to a creature within 5 feet, to restore that many Hit Points." },

    { name: "Opportunity Attack", type: "reaction", text: "When a creature you can see leaves your reach, make one melee attack against it with a weapon or an Unarmed Strike. This doesn't happen if it took the Disengage action." },
    { name: "Readied action", type: "reaction", text: "Do what you chose with the Ready action when its trigger happens." },
  ];

  // ---------- Class features ----------

  const martialDie = (c) => "1d" + byLevel({ 1: 6, 5: 8, 11: 10, 17: 12 }, c.level);
  const inspirationDie = (c) => "1d" + byLevel({ 1: 6, 5: 8, 10: 10, 15: 12 }, c.level);
  const rageDamage = (c) => byLevel({ 1: 2, 9: 3, 16: 4 }, c.level);

  const CLASSES = {
    "Barbarian": [
      { name: "Rage", type: "bonus", uses: "Rage", text: (c) => "Not in Heavy armor. You have Resistance to Bludgeoning, Piercing and Slashing damage, Advantage on Strength checks and saves, and +" + rageDamage(c) + " damage with Strength attacks. You can't cast spells or concentrate. " + (c.level >= 15 ? "It lasts 10 minutes." : "It lasts until the end of your next turn. Attacking an enemy, forcing one to save or using a Bonus Action keeps it going, for up to 10 minutes.") },
      { name: "Intimidating Presence", type: "bonus", uses: "Intimidating Presence", badge: (c) => "DC " + saveDC(c, "str"), text: "Creatures of your choice within 30 feet make a Wisdom save or are Frightened for 1 minute. They repeat the save at the end of each of their turns." },
      { name: "Retaliation", type: "reaction", text: "When a creature within 5 feet damages you, make one melee attack against it." },
      { name: "Reckless Attack", type: "other", text: "With your first attack roll of the turn, you can choose to have Advantage on Strength attack rolls until your next turn. Attack rolls against you have Advantage too." },
      { name: "Frenzy", type: "other", badge: (c) => rageDamage(c) + "d6", text: "If you use Reckless Attack while raging, the first target you hit on your turn with a Strength attack takes this much extra damage." },
      { name: "Primal Knowledge", type: "other", text: "While raging, you can use Strength for Acrobatics, Intimidation, Perception, Stealth and Survival checks." },
      { name: "Instinctive Pounce", type: "other", text: "When you enter your Rage, move up to half your Speed as part of the same Bonus Action." },
      { name: "Brutal Strike", type: "other", badge: (c) => (c.level >= 17 ? "2d10" : "1d10"), text: (c) => "When you use Reckless Attack, you can give up Advantage on one Strength attack roll to deal this extra damage on a hit and add " + (c.level >= 17 ? "two effects" : "one effect") + ", such as Forceful Blow or Hamstring Blow." },
      { name: "Persistent Rage", type: "other", uses: "Persistent Rage", text: "When you roll Initiative, you can regain all uses of Rage." },
      { name: "Relentless Rage", type: "other", badge: "DC 10", text: (c) => "If you drop to 0 Hit Points while raging, make a Constitution save to have " + 2 * c.level + " Hit Points instead. The DC goes up by 5 each time, until you finish a Short or Long Rest." },
    ],

    "Bard": [
      { name: "Bardic Inspiration", type: "bonus", uses: "Bardic Inspiration", badge: inspirationDie, text: "Inspire another creature within 60 feet. Once in the next hour, when it fails a D20 Test, it can roll this die and add it." },
      { name: "Countercharm", type: "reaction", text: "When you or a creature within 30 feet fails a save against being Charmed or Frightened, let it reroll with Advantage." },
      { name: "Cutting Words", type: "reaction", uses: "Bardic Inspiration", badge: inspirationDie, text: "When a creature within 60 feet makes a damage roll, or succeeds on an ability check or attack roll, subtract this die from its roll." },
      { name: "Font of Inspiration", type: "other", text: "Spend a spell slot to regain one use of Bardic Inspiration." },
      { name: "Superior Inspiration", type: "other", text: "When you roll Initiative, you regain uses of Bardic Inspiration until you have two." },
      { name: "Peerless Skill", type: "other", uses: "Bardic Inspiration", badge: inspirationDie, text: "When you fail an ability check or attack roll, add this die. If it still fails, the use isn't spent." },
    ],

    "Cleric": [
      { name: "Divine Spark", feature: "Channel Divinity", type: "action", uses: "Channel Divinity", badge: (c) => byLevel({ 2: 1, 7: 2, 13: 3, 18: 4 }, c.level) + "d8" + plus(c.mods.wis) + ", " + spellDC(c), text: "Magic action. Heal a creature within 30 feet by this much, or deal it as Necrotic or Radiant damage. A Constitution save halves the damage." },
      { name: "Turn Undead", feature: "Channel Divinity", type: "action", uses: "Channel Divinity", badge: spellDC, text: (c) => "Magic action. Undead of your choice within 30 feet make a Wisdom save or are Frightened and Incapacitated for 1 minute, and move away from you." + (c.features.has("Sear Undead") ? " Those that fail also take " + atLeastOne(c.mods.wis) + "d8 Radiant damage." : "") },
      { name: "Preserve Life", type: "action", uses: "Channel Divinity", badge: (c) => 5 * c.level + " Hit Points", text: "Magic action. Share this healing among Bloodied creatures within 30 feet, which can include you. It can't bring anyone above half their maximum." },
      { name: "Divine Intervention", type: "action", uses: "Divine Intervention", text: (c) => "Magic action. Cast any Cleric spell of level 5 or lower without a spell slot or Material components, unless it takes a Reaction to cast." + (c.level >= 20 ? " You can also choose Wish, but then it takes 2d4 Long Rests to return." : "") },
    ],

    "Druid": [
      { name: "Wild Companion", type: "action", uses: "Wild Shape", text: "Magic action. Cast Find Familiar without Material components, for a use of Wild Shape or a spell slot. The familiar is Fey and leaves after a Long Rest." },
      { name: "Land's Aid", type: "action", uses: "Wild Shape", badge: (c) => byLevel({ 3: 2, 10: 3, 14: 4 }, c.level) + "d6, " + spellDC(c), text: "Magic action. Creatures of your choice in a 10-foot-radius Sphere within 60 feet take this much Necrotic damage, half on a Constitution save. One creature there regains as many Hit Points as you roll with the same dice." },
      { name: "Nature's Sanctuary", type: "action", uses: "Wild Shape", text: "Magic action. For 1 minute, you and your allies have Half Cover in a 15-foot Cube within 120 feet. You can move the Cube up to 60 feet as a Bonus Action." },
      { name: "Wild Shape", type: "bonus", uses: "Wild Shape", text: (c) => "Turn into a Beast form you know for up to " + Math.floor(c.level / 2) + (c.level < 4 ? " hour" : " hours") + " and gain " + c.level + " Temporary Hit Points. Leaving the form early is a Bonus Action too." },
      { name: "Wild Resurgence", type: "other", text: "Once on each of your turns, if you have no uses of Wild Shape left, spend a spell slot to get one back. Once per Long Rest, you can also spend a use of Wild Shape to get a level 1 spell slot." },
      { name: "Natural Recovery", type: "other", uses: "Natural Recovery", text: (c) => "After a Short Rest, recover spell slots with a combined level of up to " + Math.ceil(c.level / 2) + ", none of level 6 or higher. Once per Long Rest, you can also cast one prepared Circle Spell without a slot." },
      { name: "Archdruid", type: "other", text: "If you roll Initiative with no uses of Wild Shape left, you regain one. Once per Long Rest, you can turn uses of Wild Shape into one spell slot, worth 2 spell levels each." },
    ],

    "Fighter": [
      { name: "Second Wind", type: "bonus", uses: "Second Wind", badge: (c) => "1d10 + " + c.level, text: (c) => "Regain this many Hit Points." + (c.features.has("Tactical Shift") ? " You can also move up to half your Speed without provoking Opportunity Attacks." : "") },
      { name: "Action Surge", type: "other", uses: "Action Surge", text: "On your turn, take one more action, except the Magic action. Only once per turn." },
      { name: "Tactical Mind", type: "other", uses: "Second Wind", badge: "1d10", text: "When you fail an ability check, spend a use of Second Wind to add this to the roll. If it still fails, the use isn't spent." },
      { name: "Indomitable", type: "other", uses: "Indomitable", badge: (c) => signed(c.level), text: "When you fail a save, reroll it with this bonus. You must use the new roll." },
      { name: "Combat Superiority", type: "other", uses: "Superiority Dice", text: "Spend a Superiority Die to use one of the maneuvers you know." },
      { name: "Tactical Master", type: "other", text: "When you attack with a weapon whose mastery you can use, you can use Push, Sap or Slow instead for that attack." },
    ],

    "Monk": [
      { name: "Bonus Unarmed Strike", feature: "Martial Arts", type: "bonus", badge: martialDie, text: "Make an Unarmed Strike. Martial Arts only works without armor or a Shield." },
      { name: "Flurry of Blows", feature: "Monk's Focus", type: "bonus", uses: "Focus Points", text: (c) => "Spend 1 Focus Point to make " + (c.level >= 10 ? "three" : "two") + " Unarmed Strikes." },
      { name: "Patient Defense", feature: "Monk's Focus", type: "bonus", uses: "Focus Points", text: (c) => "Take the Disengage action. Or spend 1 Focus Point to take both Disengage and Dodge" + (c.level >= 10 ? ", and gain Temporary Hit Points equal to two rolls of your Martial Arts die (" + martialDie(c) + ")." : ".") },
      { name: "Step of the Wind", feature: "Monk's Focus", type: "bonus", uses: "Focus Points", text: (c) => "Take the Dash action. Or spend 1 Focus Point to take both Disengage and Dash, and double your jump distance this turn." + (c.level >= 10 ? " You can bring a willing Large or smaller creature within 5 feet along." : "") },
      { name: "Wholeness of Body", type: "bonus", uses: "Wholeness of Body", badge: (c) => martialDie(c) + plus(c.mods.wis), text: "Regain this many Hit Points, at least 1." },
      { name: "Deflect Attacks", type: "reaction", uses: "Focus Points", badge: (c) => "1d10" + plus(c.mods.dex + c.level), text: (c) => "When an attack hits you" + (c.features.has("Deflect Energy") ? "" : " and deals Bludgeoning, Piercing or Slashing damage") + ", reduce the damage by this much. If that brings it to 0, you can spend 1 Focus Point to strike back: a creature within 5 feet (60 feet for a ranged attack) makes a DC " + saveDC(c, "wis") + " Dexterity save or takes two rolls of your Martial Arts die" + plus(c.mods.dex) + " damage." },
      { name: "Slow Fall", type: "reaction", badge: (c) => 5 * c.level + " less damage", text: "When you fall, reduce the damage by this much." },
      { name: "Uncanny Metabolism", type: "other", uses: "Uncanny Metabolism", text: (c) => "When you roll Initiative, regain all Focus Points and " + martialDie(c) + " + " + c.level + " Hit Points." },
      { name: "Stunning Strike", type: "other", uses: "Focus Points", badge: (c) => "DC " + saveDC(c, "wis"), text: "Once per turn when you hit with a Monk weapon or an Unarmed Strike, spend 1 Focus Point. The target makes a Constitution save or is Stunned until your next turn. On a success its Speed is halved, and the next attack roll against it has Advantage." },
      { name: "Open Hand Technique", type: "other", badge: (c) => "DC " + saveDC(c, "wis"), text: "When you hit with Flurry of Blows, choose one: the target can't make Opportunity Attacks until its next turn, it is pushed up to 15 feet (Strength save), or it falls Prone (Dexterity save)." },
      { name: "Fleet Step", type: "other", text: "After you take any Bonus Action other than Step of the Wind, you can use Step of the Wind right away." },
      { name: "Disciplined Survivor", type: "other", uses: "Focus Points", text: "When you fail a save, spend 1 Focus Point to reroll it. You must use the new roll." },
      { name: "Superior Defense", type: "other", uses: "Focus Points", text: "At the start of your turn, spend 3 Focus Points to have Resistance to all damage except Force for 1 minute." },
      { name: "Quivering Palm", type: "other", uses: "Focus Points", badge: (c) => "10d12, DC " + saveDC(c, "wis"), text: "When you hit with an Unarmed Strike, spend 4 Focus Points to start vibrations in the target. Later, give up one attack of your Attack action to end them: it takes this much Force damage, half on a Constitution save." },
    ],

    "Paladin": [
      { name: "Abjure Foes", type: "action", uses: "Channel Divinity", badge: spellDC, text: (c) => "Magic action. Creatures of your choice within 60 feet, up to " + atLeastOne(c.mods.cha) + ", make a Wisdom save or are Frightened for 1 minute or until they take damage. Meanwhile they can only move, take an action or take a Bonus Action on their turns." },
      { name: "Find Steed", feature: "Faithful Steed", type: "action", uses: "Faithful Steed", text: "Cast Find Steed without a spell slot." },
      { name: "Lay On Hands", type: "bonus", badge: (c) => 5 * c.level + " Hit Points", text: (c) => "Touch a creature and heal it from this pool, which refills after a Long Rest. You can also spend 5 of these points to end the Poisoned condition" + (c.features.has("Restoring Touch") ? ", or Blinded, Charmed, Deafened, Frightened, Paralyzed or Stunned." : ".") },
      { name: "Divine Smite", feature: "Paladin's Smite", type: "bonus", uses: "Paladin's Smite", text: "Right after you hit with a melee weapon or an Unarmed Strike, cast Divine Smite for 2d8 extra Radiant damage, plus 1d8 against a Fiend or Undead. Once per Long Rest this doesn't need a spell slot." },
      { name: "Divine Sense", feature: "Channel Divinity", type: "bonus", uses: "Channel Divinity", text: "For 10 minutes, you know where Celestials, Fiends and Undead within 60 feet are." },
      { name: "Holy Nimbus", type: "bonus", uses: "Holy Nimbus", badge: (c) => c.mods.cha + c.proficiency + " Radiant", text: "For 10 minutes, enemies that start their turn in your Aura of Protection take this much damage, and you have Advantage on saves forced by Fiends and Undead." },
      { name: "Sacred Weapon", type: "other", uses: "Channel Divinity", badge: (c) => signed(atLeastOne(c.mods.cha)) + " to hit", text: "When you take the Attack action, imbue a Melee weapon you hold for 10 minutes. It gets this bonus, and it can deal Radiant damage." },
    ],

    "Ranger": [
      { name: "Tireless", type: "action", uses: "Tireless", badge: (c) => "1d8" + plus(c.mods.wis), text: "Magic action. Gain this many Temporary Hit Points, at least 1." },
      { name: "Hunter's Mark", feature: "Favored Enemy", type: "bonus", uses: "Favored Enemy", badge: (c) => (c.level >= 20 ? "1d10" : "1d6"), text: "Cast Hunter's Mark without a spell slot. It needs Concentration. Your attack rolls that hit the marked creature deal this much extra Force damage." },
      { name: "Nature's Veil", type: "bonus", uses: "Nature's Veil", text: "Have the Invisible condition until the end of your next turn." },
      { name: "Superior Hunter's Defense", type: "reaction", text: "When you take damage, have Resistance to that damage." },
      { name: "Hunter's Prey", type: "other", text: "Use the option you chose. Colossus Slayer: once per turn, deal an extra 1d8 damage when you hit a creature that is missing Hit Points. Horde Breaker: once per turn, make another attack with the same weapon against a different creature within 5 feet of the first." },
    ],

    "Rogue": [
      { name: "Cunning Action", type: "bonus", text: "Take the Dash, Disengage or Hide action." },
      { name: "Steady Aim", type: "bonus", text: "Have Advantage on your next attack roll this turn. You can't have moved this turn, and your Speed is 0 until it ends." },
      { name: "Fast Hands", type: "bonus", badge: (c) => "Sleight of Hand " + skill(c, "Sleight of Hand"), text: "Pick a lock or disarm a trap with Thieves' Tools, pick a pocket, take the Utilize action, or take the Magic action to use a magic item that needs it." },
      { name: "Uncanny Dodge", type: "reaction", text: "When an attacker you can see hits you with an attack roll, halve the damage." },
      { name: "Sneak Attack", type: "other", badge: (c) => Math.ceil(c.level / 2) + "d6", text: "Once per turn, deal this much extra damage when you hit with a Finesse or Ranged weapon. You need Advantage, or an ally within 5 feet of the target and no Disadvantage." },
      { name: "Cunning Strike", type: "other", badge: (c) => "DC " + saveDC(c, "dex"), text: (c) => "Give up Sneak Attack dice to add " + (c.level >= 11 ? "up to two effects" : "an effect") + ". Poison (1d6, Constitution save, needs a Poisoner's Kit), Trip (1d6, Dexterity save) or Withdraw (1d6, move up to half your Speed without Opportunity Attacks)." + (c.level >= 14 ? " Also Daze (2d6, Constitution), Knock Out (6d6, Constitution) or Obscure (3d6, Dexterity)." : "") },
      { name: "Supreme Sneak", type: "other", text: "A Cunning Strike option for 1d6: attacking doesn't end the Invisible condition from Hide if you end the turn behind Three-Quarters or Total Cover." },
      { name: "Stroke of Luck", type: "other", uses: "Stroke of Luck", text: "When you fail a D20 Test, turn the roll into a 20." },
    ],

    "Sorcerer": [
      { name: "Dragon Companion", type: "action", uses: "Dragon Companion", text: "Cast Summon Dragon without a spell slot. It can go without Concentration, but then it lasts only 1 minute." },
      { name: "Innate Sorcery", type: "bonus", uses: "Innate Sorcery", text: (c) => "For 1 minute, the save DC of your Sorcerer spells is " + (c.spellcasting.dc + 1) + " and you have Advantage on their attack rolls." + (c.level >= 7 ? " With no uses left, you can spend 2 Sorcery Points instead." : "") },
      { name: "Create a spell slot", feature: "Font of Magic", type: "bonus", uses: "Sorcery Points", text: (c) => "Turn Sorcery Points into a slot that lasts until a Long Rest. " + [[2, "Level 1 costs 2"], [3, "level 2 costs 3"], [5, "level 3 costs 5"], [7, "level 4 costs 6"], [9, "level 5 costs 7"]].filter(([from]) => c.level >= from).map(([, text]) => text).join(", ") + "." },
      { name: "Dragon Wings", type: "bonus", uses: "Dragon Wings", text: "Grow wings for 1 hour and have a Fly Speed of 60 feet." },
      { name: "Metamagic", type: "other", uses: "Sorcery Points", text: "Spend Sorcery Points to change a spell as you cast it, with the options you know. Heightened and Quickened cost 2 points, the others 1." },
      { name: "Turn a slot into points", feature: "Font of Magic", type: "other", text: "Spend a spell slot to gain as many Sorcery Points as its level." },
      { name: "Sorcerous Restoration", type: "other", uses: "Sorcerous Restoration", text: (c) => "After a Short Rest, regain up to " + Math.floor(c.level / 2) + " Sorcery Points." },
    ],

    "Warlock": [
      { name: "Magical Cunning", type: "other", uses: "Magical Cunning", text: (c) => "Perform a 1-minute rite to regain " + (c.level >= 20 ? "all" : "up to half (rounded up)") + " of your Pact Magic slots." },
      { name: "Dark One's Blessing", type: "other", badge: (c) => atLeastOne(c.mods.cha + c.level) + " Temporary Hit Points", text: "Gain these when you reduce an enemy to 0 Hit Points, or when someone else does so within 10 feet of you." },
      { name: "Dark One's Own Luck", type: "other", uses: "Dark One's Own Luck", badge: "1d10", text: "Add this to an ability check or save after you see the roll. Only once per roll." },
      { name: "Contact Patron", type: "other", uses: "Contact Patron", text: "Cast Contact Other Plane without a spell slot. You succeed on its save." },
      { name: "Mystic Arcanum (level 6 spell)", type: "other", uses: "Mystic Arcanum (level 6 spell)", text: "Cast your level 6 arcanum spell without a spell slot." },
      { name: "Mystic Arcanum (level 7 spell)", type: "other", uses: "Mystic Arcanum (level 7 spell)", text: "Cast your level 7 arcanum spell without a spell slot." },
      { name: "Mystic Arcanum (level 8 spell)", type: "other", uses: "Mystic Arcanum (level 8 spell)", text: "Cast your level 8 arcanum spell without a spell slot." },
      { name: "Mystic Arcanum (level 9 spell)", type: "other", uses: "Mystic Arcanum (level 9 spell)", text: "Cast your level 9 arcanum spell without a spell slot." },
      { name: "Hurl Through Hell", type: "other", uses: "Hurl Through Hell", badge: (c) => "8d10, " + spellDC(c), text: "Once per turn when you hit with an attack roll, the target makes a Charisma save or vanishes until the end of your next turn. It takes this much Psychic damage unless it is a Fiend." },
    ],

    "Wizard": [
      { name: "Arcane Recovery", type: "other", uses: "Arcane Recovery", text: (c) => "After a Short Rest, recover spell slots with a combined level of up to " + Math.ceil(c.level / 2) + ", none of level 6 or higher." },
      { name: "Overchannel", type: "other", text: "Deal maximum damage with a Wizard spell cast with a slot of level 1 to 5. The first time is free. After that, until a Long Rest, you take 2d12 Necrotic damage per slot level, and 1d12 more per level each further time." },
      { name: "Signature Spells", type: "other", uses: "Signature Spells", text: "Cast each of your two signature spells once at level 3 without a spell slot." },
    ],
  };

  // ---------- Species traits and feats ----------

  // "choice" is the lineage or ancestry it belongs to, "level" when it starts.
  const giant = (choice, name, type, badge, text) => ({ name, choice, type, badge, text, uses: "Giant Ancestry" });
  const SPECIES = {
    "Dragonborn": [
      { name: "Breath Weapon", type: "action", uses: "Breath Weapon", badge: (c) => "DC " + saveDC(c, "con"), text: "In place of an attack: creatures in a 15-foot Cone or a 30-foot Line make a Dexterity save. They take the damage shown with your attacks, or half on a success." },
      { name: "Draconic Flight", level: 5, type: "bonus", uses: "Draconic Flight", text: "Grow spectral wings for 10 minutes and gain a Fly Speed equal to your Speed." },
    ],
    "Dwarf": [
      { name: "Stonecunning", type: "bonus", uses: "Stonecunning", text: "Have Tremorsense 60 feet for 10 minutes while on or touching stone." },
    ],
    "Goliath": [
      giant("Cloud Giant", "Cloud's Jaunt", "bonus", null, "Teleport up to 30 feet to a space you can see."),
      giant("Fire Giant", "Fire's Burn", "other", "1d10 Fire", "Deal this much extra damage when you hit and damage a target."),
      giant("Frost Giant", "Frost's Chill", "other", "1d6 Cold", "Deal this much extra damage when you hit and damage a target, and lower its Speed by 10 feet until your next turn."),
      giant("Hill Giant", "Hill's Tumble", "other", null, "When you hit and damage a Large or smaller creature, knock it Prone."),
      giant("Stone Giant", "Stone's Endurance", "reaction", (c) => "1d12" + plus(c.mods.con), "When you take damage, reduce it by this much."),
      giant("Storm Giant", "Storm's Thunder", "reaction", "1d8 Thunder", "When a creature within 60 feet damages you, deal this much damage to it."),
      { name: "Large Form", level: 5, type: "bonus", uses: "Large Form", text: "Become Large for 10 minutes, with Advantage on Strength checks and 10 feet more Speed." },
    ],
    "Orc": [
      { name: "Adrenaline Rush", type: "bonus", uses: "Adrenaline Rush", text: (c) => "Take the Dash action and gain " + c.proficiency + " Temporary Hit Points." },
      { name: "Relentless Endurance", type: "other", uses: "Relentless Endurance", text: "When you drop to 0 Hit Points but aren't killed outright, drop to 1 instead." },
    ],
  };

  const FEATS = [
    { name: "Alert", type: "other", text: "Right after you roll Initiative, you can swap yours with a willing ally's." },
    { name: "Savage Attacker", type: "other", text: "Once per turn when you hit with a weapon, roll its damage dice twice and use either roll." },
  ];

  // ---------- Putting the list together ----------

  // Every built-in action this character has, with all numbers filled in, and "c".
  function builtInActions(character, sheet) {
    // Some features carry a note in their name, such as "Action Surge (one use)".
    const plain = (name) => name.replace(/ \(.*/, "");
    const names = sheet.classFeatures.flatMap((entry) => entry.names);
    const features = new Set([...names, ...names.map(plain)]);
    const c = {
      ...sheet, features,
      class: character.class,
      subclass: window.SUBCLASS.builtIn(character),
      level: character.level,
      inventory: character.inventory,
    };
    const read = (value) => (typeof value === "function" ? value(c) : value);

    const entries = [
      ...(CLASSES[character.class] || []).filter((entry) => features.has(entry.feature || entry.name)),
      ...(SPECIES[character.species] || []).filter((entry) =>
        character.level >= (entry.level || 1) && (!entry.choice || entry.choice === character.speciesChoice)),
      ...FEATS.filter((entry) => sheet.feat?.name === entry.name || character.speciesChoice === entry.name),
      ...EVERYONE,
    ];
    const listed = entries.filter((entry) => !entry.when || entry.when(c)).map((entry) => {
      return {
        name: entry.name,
        type: entry.type,
        text: read(entry.text),
        badge: read(entry.badge),
        uses: entry.uses && { pool: entry.uses, key: entry.uses, ...findPool(c, entry.uses) },
      };
    });
    return { listed, c };
  }

  // Every action, homemade ones first.
  function actionsFor(character, sheet) {
    const { listed } = builtInActions(character, sheet);
    return [
      ...window.CUSTOM.actionsFor(character, sheet.values),
      ...window.SUBCLASS.actionsFor(character, sheet, currenciesOf(character, sheet)),
      ...listed,
    ];
  }

  // ---------- Currencies ----------

  // Everything the character has a number of and can spend: class resources such as Focus
  // Points, limited uses, homemade dice and points, spell slots and Hit Dice. Each one is
  // { pool, key, count, back, short }, the same as the "uses" of an action, plus
  //   die      the sides of one, if they are dice
  //   tunable  true if a customization can change how many there are, with "uses:" + pool
  function currenciesOf(character, sheet) {
    const { listed, c } = builtInActions(character, sheet);
    const job = window.RULES.classes[c.class];
    const resources = [...job.resources, ...(c.level >= 3 && job.subclasses[c.subclass]?.resources || [])]
      .filter((resource) => c.level >= (resource.from || 1))
      .map(({ name }) => ({ pool: name, key: name, ...findPool(c, name) }));
    const found = [
      ...resources.map((entry) => ({ ...entry, tunable: true })),
      ...listed.filter((action) => action.uses).map((action) => ({ ...action.uses, tunable: true })),
      ...window.SUBCLASS.poolsOf(character, sheet).filter((entry) => entry.key).map((entry) => ({ ...entry, tunable: true })),
      ...window.CUSTOM.active(character).map((entry) => window.CUSTOM.usesOf(entry, sheet.values)).filter(Boolean),
      ...sheet.spellSlots.map(({ level, count, pact }) => {
        const name = pact ? "Pact Magic slots" : "Level " + level + " spell slots";
        return { pool: name, key: name, count, back: pact ? ANY : LONG };
      }),
      { pool: "Hit Dice", key: HIT_DICE, count: sheet.hitDie.count, die: sheet.hitDie.sides, back: LONG },
    ];
    // Several actions can share a pool, so only keep the first of each.
    return found.filter((entry, index) => entry.count > 0 && found.findIndex((other) => other.key === entry.key) === index);
  }

  // Hit Dice are saved with the Hit Points, and everything else in character.used.
  const HIT_DICE = "hit-dice";
  const spentOf = (character, { key, count }) => Math.min(count, (key === HIT_DICE ? character.health.diceUsed : character.used[key]) || 0);
  function setSpent(saved, { key }, spent) {
    if (key === HIT_DICE) saved.health.diceUsed = spent;
    else saved.used[key] = spent;
  }

  window.ACTIONS = { actionsFor, currenciesOf, spentOf, setSpent };
})();
