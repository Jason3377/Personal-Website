// Works out the spell list on the Spells tab: which spells the character has, and
// what to roll for each one with their own numbers.
//
// The facts about each spell are in data/spells.js, and the "Hit / DC" and "Effect"
// columns are in data/spell-effects.js.
(function () {
  const RULES = window.RULES;
  const { signed, byLevel, withoutBrackets } = window.CHARACTER;

  // ---------- Spells you get by yourself ----------

  // These are always there, so nobody has to type them in. The number is the
  // character level they start at. Lists you choose from, such as Circle of the
  // Land, aren't here: type those spells in the builder.
  const FROM_CLASS = {
    "Bard": { 20: ["Power Word Heal", "Power Word Kill"] },
    "Druid": { 1: ["Speak with Animals"] },
    "Paladin": { 2: ["Divine Smite"], 5: ["Find Steed"] },
    "Ranger": { 1: ["Hunter's Mark"] },
    "Warlock": { 9: ["Contact Other Plane"] },
  };

  const FROM_SUBCLASS = {
    "Life Domain": {
      3: ["Aid", "Bless", "Cure Wounds", "Lesser Restoration"],
      5: ["Mass Healing Word", "Revivify"],
      7: ["Aura of Life", "Death Ward"],
      9: ["Greater Restoration", "Mass Cure Wounds"],
    },
    "Oath of Devotion": {
      3: ["Protection from Evil and Good", "Shield of Faith"],
      5: ["Aid", "Zone of Truth"],
      9: ["Beacon of Hope", "Dispel Magic"],
      13: ["Freedom of Movement", "Guardian of Faith"],
      17: ["Commune", "Flame Strike"],
    },
    "Draconic Sorcery": {
      3: ["Alter Self", "Chromatic Orb", "Command", "Dragon's Breath"],
      5: ["Fear", "Fly"],
      7: ["Arcane Eye", "Charm Monster"],
      9: ["Legend Lore", "Summon Dragon"],
    },
    "Fiend Patron": {
      3: ["Burning Hands", "Command", "Scorching Ray", "Suggestion"],
      5: ["Fireball", "Stinking Cloud"],
      7: ["Fire Shield", "Wall of Fire"],
      9: ["Geas", "Insect Plague"],
    },
  };

  const FROM_SPECIES = {
    "Tiefling": { 1: ["Thaumaturgy"] },
  };

  // The lineage or legacy chosen with the species.
  const FROM_LINEAGE = {
    "Drow": { 1: ["Dancing Lights"], 3: ["Faerie Fire"], 5: ["Darkness"] },
    "High Elf": { 1: ["Prestidigitation"], 3: ["Detect Magic"], 5: ["Misty Step"] },
    "Wood Elf": { 1: ["Druidcraft"], 3: ["Longstrider"], 5: ["Pass without Trace"] },
    "Forest Gnome": { 1: ["Minor Illusion", "Speak with Animals"] },
    "Rock Gnome": { 1: ["Mending", "Prestidigitation"] },
    "Abyssal": { 1: ["Poison Spray"], 3: ["Ray of Sickness"], 5: ["Hold Person"] },
    "Chthonic": { 1: ["Chill Touch"], 3: ["False Life"], 5: ["Ray of Enfeeblement"] },
    "Infernal": { 1: ["Fire Bolt"], 3: ["Hellish Rebuke"], 5: ["Darkness"] },
  };

  // Returns a list of [spell name, where it comes from].
  function givenSpells(character) {
    const subclass = Object.keys(FROM_SUBCLASS).find((name) =>
      name.toLowerCase() === character.subclass.trim().toLowerCase() && RULES.classes[character.class].subclasses[name]);
    const sources = [
      [FROM_CLASS[character.class], character.class],
      [FROM_SUBCLASS[subclass], subclass],
      [FROM_SPECIES[character.species], character.species],
      [FROM_LINEAGE[character.speciesChoice], character.speciesChoice],
    ];
    return sources.flatMap(([table, source]) => Object.entries(table || {})
      .filter(([level]) => character.level >= level)
      .flatMap(([, names]) => names.map((name) => [name, source])));
  }

  // ---------- Looking up a spell ----------

  // Capital letters and curly apostrophes don't matter.
  const simple = (name) => name.trim().toLowerCase().replaceAll("’", "'");

  // Finds a spell by either of its names. A note in brackets is ignored, as in
  // "Light (from my staff)". Returns [name, spell], or nothing.
  function findSpell(typed) {
    const wanted = simple(withoutBrackets(typed));
    for (const [name, spell] of Object.entries(RULES.spells)) {
      if (simple(name) === wanted) return [name, spell];
      if (spell.alsoCalled && simple(spell.alsoCalled) === wanted) return [spell.alsoCalled, spell];
    }
  }

  // ---------- The numbers ----------

  // Ability, modifier, attack and save DC. A class without spells can still get some
  // from a species or feat. Those let you choose the ability, so take the best one.
  function castingFor(sheet) {
    const ability = sheet.spellcasting?.ability ||
      ["int", "wis", "cha"].sort((a, b) => sheet.mods[b] - sheet.mods[a])[0];
    const modifier = sheet.mods[ability];
    return {
      ability,
      modifier,
      attack: sheet.tune("spellAttack", sheet.proficiency + modifier),
      roll: sheet.rollWith("spellAttack"),
      dc: sheet.tune("spellDC", 8 + sheet.proficiency + modifier),
    };
  }

  // "attack, dex" becomes ["+5", "DC 13 Dex"].
  function rollsFor(hit, casting) {
    return hit.split(", ").filter(Boolean).map((roll) => (roll === "attack"
      ? signed(casting.attack)
      : "DC " + casting.dc + " " + RULES.abilities[roll].slice(0, 3)));
  }

  // Fills in the character's level and spellcasting modifier.
  function effectFor(effect, level, modifier) {
    const text = Array.isArray(effect)
      ? byLevel({ 1: effect[0], 5: effect[1], 11: effect[2], 17: effect[3] }, level)
      : effect;
    return text
      .replace(" + MOD", modifier ? (modifier < 0 ? " − " : " + ") + Math.abs(modifier) : "")
      .replace("MOD", Math.max(0, modifier));
  }

  // The damage type, if there is exactly one. It decides the icon.
  function damageType(effect) {
    const types = effect.match(/\b(Acid|Bludgeoning|Cold|Fire|Force|Lightning|Necrotic|Piercing|Poison|Psychic|Radiant|Slashing|Thunder)\b/g) || [];
    return /\d/.test(effect) && new Set(types).size === 1 ? types[0].toLowerCase() : "";
  }

  // ---------- Putting the list together ----------

  // Every spell this character has, sorted by level and name. A spell that isn't in
  // the rules library only has a name, and its level is "other".
  function spellsFor(character, sheet) {
    const casting = castingFor(sheet);
    const typed = character.spells.split("\n").filter((line) => line.trim()).map((line) => [line.trim(), ""]);
    const list = new Map(); // by spell, so that nothing is listed twice
    for (const [text, source] of [...givenSpells(character), ...typed]) {
      const [name, spell] = findSpell(text) || [text, null];
      const key = spell || simple(text);
      if (list.has(key)) continue;
      if (!spell) {
        list.set(key, { name, level: "other" });
        continue;
      }
      const entry = Object.keys(RULES.spells).find((other) => RULES.spells[other] === spell);
      const [hit, effect] = RULES.spellEffects[entry] || [];
      const filled = effect && effectFor(effect, character.level, casting.modifier);
      list.set(key, {
        ...spell,
        name,
        source,
        rolls: effect && rollsFor(hit, casting),
        effect: filled,
        kind: filled && damageType(filled),
      });
    }
    const order = (spell) => (spell.level === "other" ? 10 : spell.level);
    return [...list.values()].sort((a, b) => order(a) - order(b) || a.name.localeCompare(b.name));
  }

  // The spells to suggest in the builder: those of the class, up to the highest level
  // it can cast. A class without spells gets the whole list.
  function suggestions(character) {
    const casts = RULES.classes[character.class]?.spells;
    if (!casts) return Object.keys(RULES.spells);
    const highest = casts.slots === "half" ? RULES.slots.half[character.level - 1].length : Math.ceil(character.level / 2);
    return RULES.spellsFor(character.class).filter((name) => RULES.spells[name].level <= highest);
  }

  window.SPELLS = { spellsFor, castingFor, suggestions };
})();
