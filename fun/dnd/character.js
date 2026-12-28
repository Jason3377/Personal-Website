// Works out everything on the character sheet from what was typed into the
// builder: modifiers, Armor Class, Hit Points, attacks and so on.
(function () {
  const RULES = window.RULES;
  const CUSTOM = window.CUSTOM;
  const SUBCLASS = window.SUBCLASS;
  const ABILITIES = Object.keys(RULES.abilities);

  function blank() {
    return {
      id: "",
      name: "",
      class: "",
      level: 1,
      subclass: "",
      subclassId: "", // the homemade subclass in use, empty for any other
      subclasses: [], // homemade subclasses, explained in subclass.js
      picks: {}, // what was chosen from the lists of a homemade subclass
      order: "",
      alignment: "",
      species: "",
      customSpecies: "",
      creatureType: "", // only for a species that isn't built in
      speciesChoice: "",
      size: "",
      background: "",
      customBackground: "",
      backgroundBonus: "",
      scores: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      extra: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 },
      skills: [],
      expertise: [],
      inventory: [], // each one is { name, quantity, worn }, "worn" also means a weapon in hand
      gold: 0,
      coins: { pp: 0, ep: 0, sp: 0, cp: 0 }, // the other coins, next to gold
      used: {}, // how many uses are spent, for example { "Second Wind": 1 }
      languages: "Common",
      spells: "",
      notes: [], // each one is { id, title, text }
      custom: [], // homemade feats, weapons, armor and items, explained in customization.js
      backstory: "", // written in Markdown
      health: { lost: 0, temp: 0, diceUsed: 0, exhaustion: 0 }, // explained in rest.js
      hitPoints: "",
      armorClass: "",
    };
  }

  const modifier = (score) => Math.floor((score - 10) / 2);
  const signed = (number) => (number < 0 ? "−" + -number : "+" + number);

  // The value for the highest level reached in a table such as { 1: 2, 6: 4 }.
  function byLevel(table, level) {
    let value = 0;
    for (const [from, entry] of Object.entries(table || {})) if (level >= from) value = entry;
    return value;
  }

  // All ways to spend a background's ability increases, written as "str+2,dex+1".
  function backgroundBonuses(background) {
    const three = RULES.backgrounds[background]?.abilities;
    if (!three) return [];
    const pairs = three.flatMap((two) => three.filter((one) => one !== two).map((one) => [[two, 2], [one, 1]]));
    return [...pairs, three.map((ability) => [ability, 1])].map((bonus) => ({
      value: bonus.map(([ability, amount]) => ability + "+" + amount).join(),
      label: bonus.map(([ability, amount]) => "+" + amount + " " + RULES.abilities[ability].slice(0, 3)).join(", "),
    }));
  }

  function bonusFor(character, ability) {
    const chosen = backgroundBonuses(character.background).find((bonus) => bonus.value === character.backgroundBonus);
    const part = chosen?.value.split(",").find((entry) => entry.startsWith(ability));
    return part ? Number(part.split("+")[1]) : 0;
  }

  function score(character, ability) {
    const base = character.scores[ability];
    const total = Math.min(30, Math.max(base, Math.min(20, base + bonusFor(character, ability))) + character.extra[ability]);
    const capstone = { Barbarian: ["str", "con"], Monk: ["dex", "wis"] }[character.class];
    if (character.level === 20 && capstone?.includes(ability)) return Math.max(total, Math.min(25, total + 4));
    return total;
  }

  const withoutBrackets = (name) => name.replace(/ \(.*/, "");

  // Finds a magic item by either of its names, or returns nothing. The kind of weapon
  // or armor can follow in brackets, as in "Flame Tongue (Longsword)".
  function findMagicItem(name) {
    const wanted = withoutBrackets(name.trim()).toLowerCase();
    return Object.entries(RULES.magicItems).find(([entry, item]) =>
      [entry, item.alsoCalled].some((other) => other && [other, withoutBrackets(other)].some((text) => text.toLowerCase() === wanted)))?.[1];
  }

  // Finds "Longsword", "+1 Longsword" or "Flame Tongue (Longsword)" in the weapon or armor
  // list. A "Mace of Smiting" is found too, because that magic item can only be a Mace.
  function lookUp(list, name) {
    const [, bonus, plain] = name.trim().toLowerCase().replace(/[()]/g, "").match(/^(?:\+([1-3])\s+)?(.*)$/);
    const matches = Object.keys(list).filter((entry) => (" " + plain).endsWith(" " + entry.toLowerCase()));
    const found = matches.sort((a, b) => b.length - a.length)[0] // "Half Plate Armor" before "Plate Armor"
      || (list[findMagicItem(name)?.fits] && findMagicItem(name).fits);
    return found ? { ...list[found], bonus: Number(bonus || 0) } : null;
  }
  const findArmor = (name) => lookUp(RULES.armor, name);
  const findWeapon = (name) => lookUp(RULES.weapons, name);

  // The armor numbers of something from the inventory or the Customization tab.
  const armorOf = (item) => (item.kind ? CUSTOM.armorOf(item) : findArmor(item.name));

  // Everything that can be worn or held, homemade things included.
  const belongings = (character) => [...character.inventory, ...character.custom];

  // Puts an item on or takes it off. Only one suit of armor and one Shield fit at a time.
  function setWorn(character, item, worn) {
    const armor = armorOf(item);
    if (worn && armor) {
      for (const other of belongings(character)) {
        const otherArmor = armorOf(other);
        if (otherArmor && (otherArmor.type === "shield") === (armor.type === "shield")) other.worn = false;
      }
    }
    item.worn = worn;
  }

  // What all coins are worth together, in gold pieces.
  function totalGold(character) {
    const { pp, ep, sp, cp } = character.coins;
    return (pp * 1000 + character.gold * 100 + ep * 50 + sp * 10 + cp) / 100;
  }

  function hasFeat(character, feat) {
    return RULES.backgrounds[character.background]?.feat === feat ||
      (character.species === "Human" && character.speciesChoice === feat);
  }

  // The damage types a species resists all the time.
  function speciesResistance({ species, speciesChoice }) {
    if (species === "Dwarf") return ["Poison"];
    if (species === "Dragonborn") return [speciesChoice.match(/\((\w+)\)/)?.[1]].filter(Boolean);
    if (species === "Tiefling") return [{ Abyssal: "Poison", Chthonic: "Necrotic", Infernal: "Fire" }[speciesChoice]].filter(Boolean);
    return [];
  }

  // What a feat does. "Magic Initiate (Cleric)" is stored without the brackets.
  function featText(name) {
    const feat = RULES.feats[withoutBrackets(name)];
    if (feat?.text) return feat.text.join(" ");
    return "Not part of the free rules, so look it up in your book" + (feat ? " (" + feat.source + ")." : ".");
  }

  function expertiseCount(character) {
    return byLevel(RULES.expertise[character.class], character.level);
  }

  const has = (weapon, property) => weapon.properties.split(", ").some((entry) => entry.startsWith(property));

  function calculate(character) {
    const { level } = character;
    const job = RULES.classes[character.class];
    const species = RULES.species[character.species];
    const background = RULES.backgrounds[character.background];
    const order = RULES.orders[character.class]?.options[character.order] || {};
    const isClass = (name, from) => character.class === name && level >= from;
    const subclassName = SUBCLASS.builtIn(character);
    const draconic = isClass("Sorcerer", 3) && subclassName === "Draconic Sorcery";

    // Customizations change a number with tune("name", number). Their formulas read
    // "values", which start as the plain numbers, without any customization.
    const values = { level, proficiency: Math.ceil(level / 4) + 1, speed: 0 };
    for (const ability of ABILITIES) values[ability] = modifier(score(character, ability));
    // Each level of Exhaustion takes 2 off every d20 roll and 5 feet off the Speed.
    const tired = character.health.exhaustion;
    const exhaustion = tired ? [
      ...["attacks", "saves", "checks", "spellAttack"].map((target) => ({ target, how: "add", amount: String(-2 * tired) })),
      { target: "speed", how: "add", amount: String(-5 * tired) },
    ] : [];
    const { tune, rollWith, grants } = CUSTOM.tuner(character, values, [...SUBCLASS.effectsOf(character), ...exhaustion]);

    const proficiency = tune("proficiency", values.proficiency);
    const scores = {};
    const mods = {};
    for (const ability of ABILITIES) {
      scores[ability] = Math.max(1, tune("score:" + ability, score(character, ability)));
      mods[ability] = tune("mod:" + ability, modifier(scores[ability]));
    }
    Object.assign(values, { proficiency }, mods); // from here on, formulas use the final ones

    // Saving throws
    const goodSaves = isClass("Monk", 14) ? ABILITIES : [...job.saves, ...(isClass("Rogue", 15) ? ["wis", "cha"] : [])];
    const aura = isClass("Paladin", 6) ? Math.max(1, mods.cha) : 0;
    const saves = {};
    for (const ability of ABILITIES) {
      const keys = ["saves", "save:" + ability];
      const proficient = goodSaves.includes(ability) || grants(keys, "proficient");
      saves[ability] = { proficient, bonus: tune(keys, mods[ability] + (proficient ? proficiency : 0) + aura), roll: rollWith(keys) };
    }

    // Plain ability checks, without a skill
    const checks = {};
    for (const ability of ABILITIES) {
      const keys = ["checks", "check:" + ability];
      checks[ability] = { bonus: tune(keys, mods[ability]), roll: rollWith(keys) };
    }

    // Skills
    const proficientSkills = new Set([...(background?.skills || []), ...character.skills]);
    const skills = Object.entries(RULES.skills).map(([name, ability]) => {
      const keys = ["checks", "check:" + ability, "skill:" + name];
      const customExpert = grants(keys, "expertise");
      const proficient = proficientSkills.has(name) || customExpert || grants(keys, "proficient");
      const expert = customExpert || (proficient && expertiseCount(character) > 0 && character.expertise.includes(name));
      let bonus = mods[ability];
      if (expert) bonus += proficiency * 2;
      else if (proficient) bonus += proficiency;
      else if (isClass("Bard", 2)) bonus += Math.floor(proficiency / 2); // Jack of All Trades
      if (order.wisdomTo?.includes(name)) bonus += Math.max(1, mods.wis);
      return { name, ability, proficient, expert, bonus: tune(keys, bonus), roll: rollWith(keys) };
    });

    // Armor
    const trained = [...job.armor, ...(order.armor ? [order.armor] : [])];
    const worn = belongings(character).filter((item) => item.worn).map(armorOf).filter(Boolean);
    const suit = worn.find((armor) => armor.type !== "shield");
    const shield = worn.find((armor) => armor.type === "shield");
    const warnings = [];
    if (tired >= 6) warnings.push("Exhaustion level 6 means your character dies.");
    else if (tired) warnings.push("Exhaustion takes " + 2 * tired + " off your d20 rolls and " + 5 * tired + " feet off your Speed (already counted).");
    let armorClass;
    if (suit) {
      const dexterity = suit.dexterity === false ? 0 : { light: mods.dex, medium: Math.min(2, mods.dex), heavy: 0 }[suit.type];
      armorClass = suit.ac + suit.bonus + dexterity;
      if (!suit.trained && !trained.includes(suit.type)) warnings.push("No training with this armor: Disadvantage on Strength and Dexterity rolls, and no spellcasting.");
      if (suit.noisy) warnings.push("This armor gives Disadvantage on Stealth checks.");
      if (suit.strength > scores.str) warnings.push("This armor needs Strength " + suit.strength + ", so your Speed is 10 feet lower (already counted).");
    } else {
      armorClass = 10 + mods.dex;
      if (isClass("Barbarian", 1)) armorClass = Math.max(armorClass, 10 + mods.dex + mods.con);
      if (isClass("Monk", 1) && !shield) armorClass = Math.max(armorClass, 10 + mods.dex + mods.wis);
      if (draconic) armorClass = Math.max(armorClass, 10 + mods.dex + mods.cha);
    }
    if (shield) {
      if (shield.trained || trained.includes("shield")) armorClass += shield.ac + shield.bonus;
      else warnings.push("No training with Shields, so yours doesn't add to your Armor Class.");
    }

    // Hit Points: full die at level 1, then the fixed value for each level
    const perLevel = Math.max(1, job.hitDie / 2 + 1 + mods.con);
    let hitPoints = Math.max(1, job.hitDie + mods.con) + perLevel * (level - 1);
    if (character.species === "Dwarf") hitPoints += level;
    if (draconic) hitPoints += level;

    // Speed
    let speed = species?.speed || 30;
    if (character.species === "Elf" && character.speciesChoice === "Wood Elf") speed = 35;
    if ((isClass("Barbarian", 5) || isClass("Ranger", 6)) && suit?.type !== "heavy") speed += 10;
    if (isClass("Monk", 2) && !suit && !shield) speed += byLevel({ 2: 10, 6: 15, 10: 20, 14: 25, 18: 30 }, level);
    if (suit?.strength > scores.str) speed -= 10;
    values.speed = speed;
    speed = Math.max(0, tune("speed", speed));
    values.speed = speed;
    const otherSpeeds = ["fly", "swim", "climb", "burrow"].map((name) => ({ name, speed: tune(name, 0) })).filter((entry) => entry.speed > 0);

    // Attacks with the weapons in hand
    const martialArts = isClass("Monk", 1) && !suit && !shield ? byLevel({ 1: 6, 5: 8, 11: 10, 17: 12 }, level) : 0;
    const withMod = (dice, mod) => dice + (mod ? (mod < 0 ? " − " : " + ") + Math.abs(mod) : "");
    const biggerDie = (dice) => (martialArts > Number(dice.split("d")[1]) ? "1d" + martialArts : dice);
    const masters = job.features[1].includes("Weapon Mastery");

    // "5 ft", "10 ft" with Reach, "20/60 ft" for a bow, or "5 ft or 20/60 ft" when thrown
    function rangeOf(weapon) {
      const far = weapon.properties.match(/Range (\d+(?:\/\d+)?)/)?.[1];
      const reach = has(weapon, "Reach") ? "10 ft" : "5 ft";
      return [!weapon.ranged && reach, far && far + " ft"].filter(Boolean).join(" or ");
    }

    function attack(item) {
      const weapon = item.kind ? CUSTOM.weaponOf(item) : findWeapon(item.name);
      if (!weapon) return null;
      const hitKeys = ["attacks", weapon.ranged ? "ranged" : "melee"];
      const damageKeys = ["damage", weapon.ranged ? "rangedDamage" : "meleeDamage"];
      // A homemade weapon says for itself what it profits from.
      const own = weapon.custom;
      const others = !own || weapon.others; // bonuses from other items, feats and features
      const change = (keys, number) => (others ? tune(keys, number) : number);
      const monkWeapon = others && martialArts && !weapon.ranged && (weapon.type === "simple" || has(weapon, "Light"));
      const proficient = own ? weapon.proficient : weapon.type === "simple" || order.martial || job.weapons === "Simple and Martial weapons" ||
        ["Finesse", "Light"].some((property) => job.weapons.includes(property) && has(weapon, property));
      const training = proficient ? proficiency * (own && weapon.expertise ? 2 : 1) : 0;
      const mod = own && !weapon.addAbility ? 0 : weapon.ability ? mods[weapon.ability] : has(weapon, "Finesse") || monkWeapon ? Math.max(mods.str, mods.dex) : weapon.ranged ? mods.dex : mods.str;
      const dice = (text) => withMod(monkWeapon ? biggerDie(text) : text, change(damageKeys, mod + weapon.bonus));
      const oneHand = dice(weapon.damage);
      const versatile = weapon.properties.match(/Versatile \((\w+)\)/);
      const twoHands = versatile ? dice(versatile[1]) : oneHand;
      return {
        name: item.name.trim(),
        quantity: item.quantity || 1,
        range: rangeOf(weapon),
        hit: signed(change(hitKeys, mod + weapon.bonus + training) - (others ? 0 : 2 * tired)),
        dc: weapon.save ? "DC " + change("featureDC", CUSTOM.evaluate(weapon.saveDC, values)) + " " + RULES.abilities[weapon.save].slice(0, 3) : "",
        roll: others ? rollWith(hitKeys) : "",
        damage: oneHand,
        twoHands: twoHands !== oneHand ? twoHands : "",
        kind: weapon.kind,
        extra: weapon.extra,
        properties: weapon.properties,
        mastery: own || (masters && proficient) ? weapon.mastery : "",
        light: has(weapon, "Light"),
        proficient,
      };
    }
    const attacks = belongings(character).filter((item) => item.worn).map(attack).filter(Boolean);

    // Attacks that need no weapon. The DC is for the Grapple and Shove options.
    const fistMod = martialArts ? Math.max(mods.str, mods.dex) : mods.str;
    const unarmedDC = tune("featureDC", 8 + fistMod + proficiency);
    const fistDamage = tune(["damage", "meleeDamage"], fistMod);
    attacks.push({
      name: "Unarmed Strike",
      range: "5 ft",
      hit: signed(tune(["attacks", "melee"], fistMod + proficiency)),
      roll: rollWith(["attacks", "melee"]),
      damage: martialArts ? withMod("1d" + martialArts, fistDamage) : String(Math.max(0, 1 + fistDamage)),
      kind: "bludgeoning",
      proficient: true,
    });
    if (character.species === "Dragonborn") {
      attacks.push({
        name: "Breath Weapon",
        range: "15 ft Cone or 30 ft Line",
        hit: "DC " + tune("featureDC", 8 + mods.con + proficiency),
        damage: byLevel({ 1: 1, 5: 2, 11: 3, 17: 4 }, level) + "d10",
        kind: character.speciesChoice.match(/\((\w+)\)/)?.[1].toLowerCase() || "",
        properties: "Dexterity save for half",
        proficient: true,
      });
    }

    // Spells
    let spellcasting = null;
    let plainSlots = [];
    const spellSlots = []; // each one is { level, count, pact }
    if (job.spells) {
      const { ability, slots, cantrips, prepared } = job.spells;
      const pact = { count: byLevel({ 1: 1, 2: 2, 11: 3, 17: 4 }, level), level: Math.min(5, Math.ceil(level / 2)) };
      spellcasting = {
        ability,
        dc: tune("spellDC", 8 + proficiency + mods[ability]),
        cantrips: Math.max(0, tune("cantrips", cantrips ? cantrips[level - 1] + (order.cantrips || 0) : 0)),
        prepared: Math.max(0, tune("prepared", prepared[level - 1])),
      };
      if (slots === "pact") spellSlots.push({ level: pact.level, count: tune("pactSlots", pact.count), pact: true });
      else plainSlots = RULES.slots[slots][level - 1];
    }
    // Everyone can get slots from a customization, also classes that don't cast spells.
    for (let at = 1; at <= 9; at++) spellSlots.push({ level: at, count: tune("slot:" + at, plainSlots[at - 1] || 0) });

    // Damage types that hurt less or more, as { resistance: ["Fire"], ... }
    const defenses = { resistance: speciesResistance(character), immunity: [], vulnerability: [] };
    for (const how of Object.keys(defenses)) {
      const found = ["All", ...CUSTOM.DAMAGE_TYPES].filter((type) => defenses[how].includes(type) || grants("defense:" + type, how));
      defenses[how] = found.includes("All") ? ["All damage"] : found;
    }

    // Features and traits. "homemade" are the names from a homemade subclass. They are kept
    // apart, because a name such as "Rage" would otherwise bring the built-in action with it.
    const classFeatures = [];
    const homemade = SUBCLASS.chosen(character);
    for (let at = 1; at <= level; at++) {
      const names = [...(job.features[at] || [])];
      const own = SUBCLASS.namesAt(character, at);
      if (job.subclassLevels.includes(at) && !homemade) {
        if (subclassName) names.push(...job.subclasses[subclassName].features[at]);
        else names.push((character.subclass.trim() || "Subclass") + " feature");
      }
      if (names.length || own.length) classFeatures.push({ level: at, names, homemade: own });
    }
    const traits = Object.entries(species?.traits || {}).map(([name, text]) => ({ name, text }));
    if (species?.choice && character.speciesChoice) {
      const text = species.choice.feat ? featText(character.speciesChoice) : species.choice.options[character.speciesChoice];
      traits.unshift({ name: species.choice.label + ": " + character.speciesChoice, text });
    }
    const feat = background && { name: background.feat, text: featText(background.feat) };
    const feats = [
      feat && { ...feat, from: character.background },
      species?.choice?.feat && character.speciesChoice && { name: character.speciesChoice, text: featText(character.speciesChoice), from: character.species },
    ].filter(Boolean);

    const typed = (value, automatic) => (value === "" ? automatic : Number(value));
    const perception = skills.find((skill) => skill.name === "Perception");
    const hitDiceCount = Math.max(0, tune("hitDice", level));
    const passiveBonus = { Advantage: 5, Disadvantage: -5 }[perception.roll] || 0;
    const initiativeKeys = ["checks", "check:dex", "initiative"]; // Initiative is a Dexterity check
    return {
      tune,
      rollWith,
      values,
      species: character.species || character.customSpecies.trim(),
      background: character.background || character.customBackground.trim(),
      creatureType: species ? "Humanoid" : character.creatureType.trim(), // every built-in species is Humanoid
      size: species ? (species.sizes.includes(character.size) ? character.size : species.sizes[0]) : "",
      proficiency,
      scores,
      mods,
      saves,
      checks,
      skills,
      warnings,
      armorClass: tune("armorClass", typed(character.armorClass, armorClass)),
      hitPoints: Math.max(1, tune("hitPoints", typed(character.hitPoints, hitPoints))),
      hitDie: { count: hitDiceCount, sides: job.hitDie },
      hitDice: hitDiceCount + "d" + job.hitDie,
      initiative: tune(initiativeKeys, mods.dex + (hasFeat(character, "Alert") ? proficiency : 0)),
      initiativeRoll: rollWith(initiativeKeys),
      speed,
      otherSpeeds,
      passivePerception: tune("passivePerception", 10 + perception.bonus + 2 * tired + passiveBonus),
      attacks,
      attackWith: attack, // works out any weapon, also one that isn't in hand
      unarmedDC,
      spellcasting,
      spellSlots: spellSlots.filter((slot) => slot.count > 0),
      classFeatures,
      traits,
      feat,
      feats, // the same, plus the one a Human chooses
      defenses,
      training: {
        armor: ["light", "medium", "heavy", "shield"].filter((type) => trained.includes(type))
          .map((type) => (type === "shield" ? "Shields" : type[0].toUpperCase() + type.slice(1))).join(", ") || "None",
        weapons: order.martial ? "Simple and Martial weapons" : job.weapons,
        tools: [...new Set([job.tools, background?.tool])].filter(Boolean).join("; ") || "None",
      },
    };
  }

  window.CHARACTER = { blank, calculate, score, bonusFor, backgroundBonuses, expertiseCount, byLevel, findArmor, findWeapon, findMagicItem, withoutBrackets, belongings, armorOf, setWorn, totalGold, signed, modifier };
})();
