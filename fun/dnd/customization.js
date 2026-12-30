// The rules behind the Customization tab: what a homemade feat, weapon, armor or item
// is made of, and how it changes the numbers on the character sheet.
// The tab itself (buttons and forms) is in customize-tab.js.
//
// A customization is saved with the character, in character.custom:
//   id           made up by the page
//   kind         "feat", "weapon", "armor" or "item"
//   name, text   the description can use Markdown
//   worn         true while it counts: worn, in hand, or switched on for a feat
//   weapon       numbers for a weapon, see blank() below
//   armor        numbers for an armor, see blank() below
//   effects      list of { target, how, amount }, such as { target: "armorClass", how: "add", amount: "1" }
//   uses         { count, back }, where back is one of the names in RECHARGE
//   actions      list of { type, name, text, spends } for the Actions tab
//
// Amounts and counts are small formulas such as "2", "level / 2" or "13 + dex".
//
// TO LET CUSTOMIZATIONS CHANGE A NEW NUMBER
// 1. Add it to targets() below, so that it shows up in the menu.
// 2. Where the number is worked out, wrap it: tune("yourTarget", number). On the
//    sheet this is sheet.tune(...).
//
// Homemade subclasses use the same changes and formulas, see subclass.js.
// Short and Long Rests are in rest.js.
(function () {
  const RULES = window.RULES;

  const KINDS = { feat: "Feat", weapon: "Weapon", armor: "Armor", item: "Item" };

  // When uses come back. "all" means all of them, a number means that many.
  const RECHARGE = {
    short: { label: "All after a Short or Long Rest", text: "Back after a Short or Long Rest.", short: "all", long: "all" },
    one: { label: "One after a Short Rest, all after a Long Rest", text: "One use back after a Short Rest, all after a Long Rest.", short: 1, long: "all" },
    long: { label: "All after a Long Rest", text: "Back after a Long Rest.", short: 0, long: "all" },
    never: { label: "Never by themselves", text: "Doesn't come back by resting.", short: 0, long: 0 },
  };

  // What an effect can do. The first three need an amount.
  const HOW = {
    add: "Add or subtract",
    set: "Set to",
    least: "At least",
    advantage: "Advantage",
    disadvantage: "Disadvantage",
    proficient: "Proficiency",
    expertise: "Expertise",
    resistance: "Resistance",
    immunity: "Immunity",
    vulnerability: "Vulnerability",
  };

  const DAMAGE_TYPES = ["Acid", "Bludgeoning", "Cold", "Fire", "Force", "Lightning", "Necrotic", "Piercing", "Poison", "Psychic", "Radiant", "Slashing", "Thunder"];
  const needsAmount = (how) => ["add", "set", "least"].includes(how);

  function blank(kind) {
    return {
      id: "",
      kind,
      name: "",
      text: "",
      worn: false,
      weapon: {
        type: "simple", ranged: false, damage: "1d6", versatile: "1d8", kind: "slashing", extra: "",
        ability: "", // empty means Strength or Dexterity, following the normal rules
        bonus: 0, properties: [], range: "", mastery: "",
        save: "", // the ability a target saves with, empty for none
        saveDC: "8 + proficiency + str",
        // What it profits from. "others" are bonuses from other items, feats and features.
        proficient: true, expertise: false, addAbility: true, others: true,
      },
      armor: { type: "light", ac: 11, bonus: 0, strength: 0, noisy: false, trained: true, dexterity: true },
      effects: [],
      uses: { count: "", back: "short" },
      actions: [],
    };
  }

  // Fills in anything an older save is missing.
  function complete(entry) {
    const base = blank(entry.kind);
    return {
      ...base, ...entry,
      weapon: { ...base.weapon, ...entry.weapon },
      armor: { ...base.armor, ...entry.armor },
      uses: { ...base.uses, ...entry.uses },
    };
  }

  // ---------- Everything that can be changed ----------

  const NUMBER = ["add", "set", "least"];
  const ROLL = [...NUMBER, "advantage", "disadvantage"]; // something you roll a d20 for
  const SAVE = [...ROLL, "proficient"];
  const SKILL = [...SAVE, "expertise"];
  const DEFENSE = ["resistance", "immunity", "vulnerability"]; // against a damage type

  // The menu, as { group: [[key, label, what an effect can do], ...] }. "pools" are the
  // names of the limited uses the character has, such as "Rage".
  function targets(pools = []) {
    const abilities = Object.entries(RULES.abilities);
    return {
      "Defense and movement": [
        ["armorClass", "Armor Class", NUMBER],
        ["hitPoints", "Hit Point maximum", NUMBER],
        ["hitDice", "Number of Hit Dice", NUMBER],
        ["speed", "Speed", NUMBER],
        ["fly", "Fly Speed", NUMBER],
        ["swim", "Swim Speed", NUMBER],
        ["climb", "Climb Speed", NUMBER],
        ["burrow", "Burrow Speed", NUMBER],
      ],
      "General": [
        ["proficiency", "Proficiency Bonus", NUMBER],
        ["initiative", "Initiative", ROLL],
        ["passivePerception", "Passive Perception", NUMBER],
      ],
      "Damage you take": ["All", ...DAMAGE_TYPES].map((name) => ["defense:" + name, name + " damage", DEFENSE]),
      "Attacks": [
        ["attacks", "All weapon and unarmed attack rolls", ROLL],
        ["melee", "Melee attack rolls", ROLL],
        ["ranged", "Ranged attack rolls", ROLL],
        ["damage", "All weapon and unarmed damage", NUMBER],
        ["meleeDamage", "Melee damage", NUMBER],
        ["rangedDamage", "Ranged damage", NUMBER],
        ["attackCount", "Attacks per Attack action", NUMBER],
        ["featureDC", "Save DC of features, Grapple and Shove", NUMBER],
      ],
      "Ability scores": abilities.map(([key, name]) => ["score:" + key, name + " score", NUMBER]),
      "Ability modifiers": abilities.map(([key, name]) => ["mod:" + key, name + " modifier", NUMBER]),
      "Saving throws": [
        ["saves", "All saving throws", SAVE],
        ...abilities.map(([key, name]) => ["save:" + key, name + " saves", SAVE]),
      ],
      "Ability checks": [
        ["checks", "All ability checks and skills", ROLL],
        ...abilities.map(([key, name]) => ["check:" + key, name + " checks and skills", ROLL]),
      ],
      "Skills": Object.keys(RULES.skills).map((name) => ["skill:" + name, name, SKILL]),
      "Spells": [
        ["spellAttack", "Spell attack rolls", ROLL],
        ["spellDC", "Spell save DC", NUMBER],
        ["cantrips", "Cantrips known", NUMBER],
        ["prepared", "Prepared spells", NUMBER],
        ["pactSlots", "Pact Magic slots", NUMBER],
        ...Array.from({ length: 9 }, (_, index) => ["slot:" + (index + 1), "Level " + (index + 1) + " spell slots", NUMBER]),
      ],
      "Limited uses": pools.map((name) => ["uses:" + name, "Uses of " + name, NUMBER]),
    };
  }

  function findTarget(key) {
    if (key.startsWith("uses:")) return [key, "Uses of " + key.slice(5), NUMBER];
    return Object.values(targets()).flat().find(([other]) => other === key);
  }

  // One line for people, such as "Armor Class +1" or "Advantage: Stealth".
  function describe({ target, how, amount }) {
    const label = findTarget(target)?.[1] || target;
    if (!needsAmount(how)) return HOW[how] + ": " + label;
    if (how === "set") return label + " set to " + amount;
    if (how === "least") return label + " at least " + amount;
    const text = amount.trim().replace(/^\+\s*/, "").replace("-", "−");
    return label + (text.startsWith("−") ? " " + text : /^\d+$/.test(text) ? " +" + text : " + " + text);
  }

  // ---------- Formulas ----------

  // The words a formula can use. "speed" is mostly for a Fly Speed equal to your Speed.
  const WORDS = { level: "level", proficiency: "proficiency", prof: "proficiency", speed: "speed" };
  for (const [key, name] of Object.entries(RULES.abilities)) {
    WORDS[key] = key;
    WORDS[name.toLowerCase()] = key;
  }

  // Works out a formula with + - * / and brackets. "values" holds a number for each
  // word. Returns null when the text isn't a formula. The result is rounded down.
  function evaluate(text, values) {
    const parts = String(text).toLowerCase().replaceAll("−", "-").replaceAll("×", "*").match(/\d+(\.\d+)?|[a-z]+|\S/g) || [];
    let at = 0;

    function single() {
      const part = parts[at++];
      if (part === "-") return -single();
      if (part === "+") return single();
      if (part === "(") {
        const inside = sum();
        return parts[at++] === ")" ? inside : NaN;
      }
      if (/^\d/.test(part)) return Number(part);
      return Object.hasOwn(WORDS, part) ? values[WORDS[part]] : NaN;
    }
    function product() {
      let result = single();
      while (["*", "x", "/"].includes(parts[at])) {
        const divide = parts[at++] === "/";
        const next = single();
        result = divide ? result / next : result * next;
      }
      return result;
    }
    function sum() {
      let result = product();
      while (["+", "-"].includes(parts[at])) result += parts[at++] === "-" ? -product() : product();
      return result;
    }

    const result = parts.length ? sum() : NaN;
    return at === parts.length && Number.isFinite(result) ? Math.floor(result) : null;
  }

  // Tries a formula with a 1 for every word, just to see if it can be read.
  const isFormula = (text) => evaluate(text, Object.fromEntries(Object.values(WORDS).map((word) => [word, 1]))) !== null;

  // ---------- Changing the numbers ----------

  const active = (character) => character.custom.filter((entry) => entry.worn);

  // Makes the functions that calculate() uses. "more" are effects that don't come from a
  // customization, such as Exhaustion. "values" are the numbers for formulas.
  // It may change them later, and formulas then use the new ones.
  function tuner(character, values, more = []) {
    const effects = [...active(character).flatMap((entry) => entry.effects), ...more];
    const about = (keys, how) => effects.filter((effect) => effect.how === how && [keys].flat().includes(effect.target));

    // Returns the number after all effects on it. "keys" is one target or a list, for
    // example ["saves", "save:dex"]. "Set to" goes first, then adding, then "at least".
    function tune(keys, number) {
      const amounts = (how) => about(keys, how).map((effect) => evaluate(effect.amount, values)).filter((amount) => amount !== null);
      const start = amounts("set").at(-1) ?? number;
      return Math.max(amounts("add").reduce((total, amount) => total + amount, start), ...amounts("least"));
    }

    // "Advantage", "Disadvantage", or "" for neither. Having both cancels out.
    function rollWith(keys) {
      const good = about(keys, "advantage").length > 0;
      const bad = about(keys, "disadvantage").length > 0;
      return good === bad ? "" : good ? "Advantage" : "Disadvantage";
    }

    const grants = (keys, how) => about(keys, how).length > 0;
    return { tune, rollWith, grants };
  }

  // ---------- Weapons and armor ----------

  // Homemade weapons and armor in the same shape as those in data/equipment.js.
  function weaponOf(entry) {
    if (entry.kind !== "weapon") return null;
    const { properties, range, versatile, ...weapon } = entry.weapon;
    const has = (name) => properties.includes(name);
    const texts = properties.map((name) => {
      if (name === "Versatile") return "Versatile (" + versatile + ")";
      // A bow is written with its range, a dagger with the range for throwing it.
      if (range && (name === "Thrown" || (name === "Ammunition" && !has("Thrown")))) return name + " (Range " + range + ")";
      return name;
    });
    if (range && !has("Thrown") && !has("Ammunition")) texts.push("Range " + range);
    return { ...weapon, properties: texts.join(", "), custom: true };
  }
  const armorOf = (entry) => (entry.kind === "armor" ? entry.armor : null);

  // The short facts of a weapon or armor, such as "Finesse, Light" or "Armor Class 14".
  // What to roll for a weapon depends on the character, so that isn't in here.
  function facts(entry) {
    const bonus = (number) => number !== 0 && (number < 0 ? "−" + -number : "+" + number) + " magic bonus";
    if (entry.kind === "weapon") {
      const { properties, mastery, bonus: magic } = weaponOf(entry);
      return [bonus(magic), properties, mastery && "Mastery: " + mastery].filter(Boolean);
    }
    if (entry.kind === "armor") {
      const { type, ac, bonus: magic } = entry.armor;
      return type === "shield" ? ["Shield, +" + (ac + magic) + " Armor Class"] : [type[0].toUpperCase() + type.slice(1) + " armor", "Armor Class " + (ac + magic)];
    }
    return [];
  }

  // ---------- Limited uses and actions ----------

  // The name under which spent uses are saved in character.used.
  const usesKey = (entry) => "custom:" + entry.id;

  // The uses of a customization, or null if it has none. "values" are for the formula.
  function usesOf(entry, values) {
    const count = Math.min(50, evaluate(entry.uses.count, values) || 0);
    return count > 0 ? { pool: entry.name, key: usesKey(entry), count, back: RECHARGE[entry.uses.back].text, short: RECHARGE[entry.uses.back].short } : null;
  }

  // What customizations add to the Actions tab.
  function actionsFor(character, values) {
    return active(character).flatMap((entry) => {
      const uses = usesOf(entry, values);
      const actions = entry.actions.map(({ type, name, text, spends }) => (
        { name: name || entry.name, type, text, markdown: true, uses: spends && uses }));
      // Uses that no action spends still need a place for their buttons.
      if (uses && !actions.some((action) => action.uses)) {
        actions.push({ name: entry.name, type: "other", text: entry.text, markdown: true, uses });
      }
      return actions;
    });
  }

  // Gives back the uses that return after a "short" or "long" rest, and returns the
  // names of the customizations that got some. rest.js calls it. The homemade subclass
  // does the same in subclass.js.
  function rest(character, length) {
    const names = [];
    for (const entry of character.custom) {
      const back = RECHARGE[entry.uses.back][length];
      const used = character.used[usesKey(entry)] || 0;
      if (!used || !back) continue;
      character.used[usesKey(entry)] = back === "all" ? 0 : Math.max(0, used - back);
      names.push(entry.name);
    }
    return names;
  }

  window.CUSTOM = { KINDS, RECHARGE, HOW, DAMAGE_TYPES, needsAmount, blank, complete, targets, findTarget, describe, evaluate, isFormula, active, tuner, weaponOf, armorOf, facts, usesKey, usesOf, actionsFor, rest };
})();
