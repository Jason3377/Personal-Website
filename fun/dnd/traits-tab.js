// The Traits tab on the character sheet: what your character is and what protects them,
// all in one place. There is nothing to click here, everything comes from the other tabs.
//
// app.js calls TRAITS_TAB(helpers) once and gets back the function that draws the tab.
window.TRAITS_TAB = function ({ el, pairs, rollTag }) {
  const RULES = window.RULES;
  const { signed } = window.CHARACTER;
  const { currentHitPoints, diceLeft } = window.REST;

  // Protection from species traits and class features that isn't a plain number. The name
  // must be the same as in rules.js or data/classes.js. The texts are shortened from the
  // System Reference Document 5.2.1.
  const PROTECTIONS = {
    // Species
    "Dwarven Resilience": "Advantage on saves against being Poisoned.",
    "Fey Ancestry": "Advantage on saves against being Charmed.",
    "Gnomish Cunning": "Advantage on Intelligence, Wisdom and Charisma saves.",
    "Brave": "Advantage on saves against being Frightened.",
    "Powerful Build": "Advantage on checks to end the Grappled condition.",
    // Classes
    "Rage": "While raging, Resistance to Bludgeoning, Piercing and Slashing damage, and Advantage on Strength saves.",
    "Danger Sense": "Advantage on Dexterity saves, unless you are Incapacitated.",
    "Evasion": "When a Dexterity save would halve the damage, you take none on a success and half on a failure.",
    "Self-Restoration": "At the end of each of your turns, end Charmed, Frightened or Poisoned on yourself.",
    "Superior Defense": "For 3 Focus Points, Resistance to all damage except Force for 1 minute.",
    "Elusive": "Attack rolls against you can't have Advantage, unless you are Incapacitated.",
    // Subclasses
    "Mindless Rage": "While raging, Immunity to the Charmed and Frightened conditions.",
    "Nature's Ward": "Resistance to a damage type that depends on your land: Fire (Arid), Cold (Polar), Lightning (Temperate) or Poison (Tropical).",
    "Defensive Tactics": "Your choice: Opportunity Attacks against you have Disadvantage, or a creature that hits you has Disadvantage on its other attack rolls against you this turn.",
    "Superior Hunter's Defense": "When you take damage, use your Reaction to have Resistance to it.",
    "Elemental Affinity": "Resistance to the damage type you chose for this feature.",
    "Fiendish Resilience": "Resistance to a damage type you choose after each Short or Long Rest.",
  };

  // Conditions that can't affect you, by the feature that gives this.
  const CONDITIONS = { "Aura of Courage": "Frightened", "Aura of Devotion": "Charmed", "Nature's Ward": "Poisoned" };

  return function traitsTab(character, sheet) {
    const features = [...sheet.traits.map((trait) => trait.name), ...sheet.classFeatures.flatMap((entry) => entry.names)];
    const { resistance, immunity, vulnerability } = sheet.defenses;
    const conditions = features.filter((name) => CONDITIONS[name]).map((name) => CONDITIONS[name] + " condition");
    const list = (entries) => entries.join(", ") || "None";

    const speeds = [["Walk", sheet.speed], ...sheet.otherSpeeds.map(({ name, speed }) => [name[0].toUpperCase() + name.slice(1), speed])];
    const saves = Object.entries(sheet.saves).map(([ability, { bonus, roll }]) =>
      el("li", {}, RULES.abilities[ability] + " ", el("span", { class: "bonus" }, signed(bonus)), rollTag(roll)));
    const protections = features.filter((name) => PROTECTIONS[name]);

    return el("div", { class: "columns" },
      el("div", {},
        el("h2", {}, "Body"),
        pairs([
          ["Creature type", sheet.creatureType || "–"],
          ["Size", sheet.size || "–"],
          ["Speed", speeds.length > 1 ? speeds.map(([name, speed]) => name + " " + speed + " feet").join(", ") : sheet.speed + " feet"],
        ]),
        el("h2", {}, "Staying alive"),
        pairs([
          ["Armor Class", String(sheet.armorClass)],
          ["Hit Points", currentHitPoints(character, sheet) + " of " + sheet.hitPoints + (character.health.temp ? ", plus " + character.health.temp + " temporary" : "")],
          ["Hit Dice", diceLeft(character, sheet) + " of " + sheet.hitDice + " left"],
        ])),
      el("div", {},
        el("h2", {}, "Damage and conditions"),
        pairs([
          ["Resistances", list(resistance)],
          ["Immunities", list([...immunity, ...conditions])],
          ["Vulnerabilities", list(vulnerability)],
        ]),
        el("h2", {}, "Saving throws"),
        el("ul", { class: "plain saves" }, saves),
        protections.length > 0 && [
          el("h2", {}, "Other defenses"),
          protections.map((name) => el("p", {}, el("strong", {}, name + ". "), PROTECTIONS[name])),
        ]));
  };
};
