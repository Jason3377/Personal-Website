// The rules behind homemade subclasses: what they are made of, and what they add to the
// character sheet. The form is in subclass-form.js, and features-tab.js shows the result.
//
// A homemade subclass is saved with the character, in character.subclasses. The one that
// is in use has its id in character.subclassId.
//   id, name, text   the description can use Markdown
//   class            the class it belongs to
//   levels           list of { id, level, parts }
//
// Each part of a level is { id, type, title, text } plus what its type needs, see
// blankPart() below. The types are:
//   text      only a title and a text
//   changes   changes to the numbers on the sheet, the same as for a homemade feat
//   pool      dice or points that can grow with the level
//   ability   something to do, which can cost its own uses or another currency
//   list      a list of options, each with a title and a text
//   pick      lets you choose some options from a list
//
// What was chosen from the lists is in character.picks, as { id of the pick: [ids of options] }.
(function () {
  const RULES = window.RULES;
  const { RECHARGE, evaluate } = window.CUSTOM;
  const FIRST_LEVEL = 3; // every class gets its subclass at level 3

  // ---------- Making new ones ----------

  let made = 0;
  const newId = () => Date.now().toString(36) + "-" + (made++).toString(36) + Math.floor(Math.random() * 1296).toString(36);

  const blank = (className) => ({ id: newId(), class: className, name: "", text: "", levels: [] });
  const blankLevel = (level) => ({ id: newId(), level, parts: [] });
  const blankOption = () => ({ id: newId(), title: "", text: "" });

  // From this level on, there are "count" of them, with "die" sides. Empty means "as before".
  const blankStep = (level, count = "", die = "") => ({ level, count, die });

  function blankPart(type, level = FIRST_LEVEL) {
    const base = { id: newId(), type, title: "", text: "" };
    return {
      text: base,
      changes: { ...base, effects: [] },
      pool: {
        ...base,
        kind: "dice", // or "points"
        steps: [blankStep(level, "2", "6")],
        back: "short", // one of the names in RECHARGE, or empty if they are never spent
      },
      ability: {
        ...base,
        where: "action", // the subtab of the Actions tab
        check: "", // "attack", or the ability a target saves with
        bonus: "", // the bonus to hit or the save DC, as a formula
        half: false, // half damage on a successful save
        gives: "", // "damage", "healing", "temp" or "effect"
        amount: "", // dice and numbers, such as "2d6 + wis"
        damage: "fire",
        effect: "",
        cost: "", // "uses" for its own limited uses, "currency" for something else
        steps: [blankStep(level, "1")], // its own uses
        back: "long",
        currency: "", // the name of the currency, such as "Focus Points"
        price: "1",
      },
      list: { ...base, options: [] },
      pick: { ...base, list: "", count: 1 },
    }[type];
  }

  // Fills in anything an older save is missing.
  function complete(subclass) {
    return {
      ...blank(subclass.class), ...subclass,
      levels: (subclass.levels || []).map((entry) => ({
        ...entry, parts: entry.parts.map((part) => ({ ...blankPart(part.type, entry.level), ...part })),
      })),
    };
  }

  // ---------- What a character has ----------

  // The homemade subclass in use, or nothing.
  const chosen = (character) => (character.level >= FIRST_LEVEL
    ? character.subclasses.find((entry) => entry.id === character.subclassId && entry.class === character.class)
    : undefined);

  // The name of the built-in subclass in use, or nothing. A homemade one may have the same name.
  function builtIn(character) {
    if (character.subclassId) return undefined;
    const wanted = character.subclass.trim().toLowerCase();
    return Object.keys(RULES.classes[character.class]?.subclasses || {}).find((name) => name.toLowerCase() === wanted);
  }

  const sorted = (levels) => [...levels].sort((a, b) => a.level - b.level);
  const reachedLevels = (character) => sorted(chosen(character)?.levels || []).filter((entry) => entry.level <= character.level);
  const reachedParts = (character) => reachedLevels(character).flatMap((entry) => entry.parts);

  // The name of a part. A pick without a title is named after its list.
  function titleOf(part, subclass) {
    if (part.title) return part.title;
    if (part.type === "pick") {
      const list = findList(subclass, part.list);
      return list ? "Choose from " + list.title : "";
    }
    return "";
  }

  // The names to list under a level in the Main tab.
  const namesAt = (character, level) => reachedLevels(character).filter((entry) => entry.level === level)
    .flatMap((entry) => entry.parts).map((part) => titleOf(part, chosen(character))).filter(Boolean);

  // All changes to numbers, in the same shape as those of a customization.
  const effectsOf = (character) => reachedParts(character).filter((part) => part.type === "changes").flatMap((part) => part.effects);

  // ---------- Dice, points and limited uses ----------

  // What a list of steps comes to at this level. Each step only changes what it names,
  // so "level 10: d10" keeps the number of dice.
  function growTo(steps, level, values) {
    let count = "0";
    let die = "";
    for (const step of sorted(steps)) {
      if (step.level > level) break;
      count = step.count || count;
      die = step.die || die;
    }
    return { count: Math.max(0, evaluate(count, values) || 0), die: Number(die) };
  }

  const isPool = (part) => part.type === "pool" || (part.type === "ability" && part.cost === "uses");

  // Everything of this subclass that can be counted, as { id, pool, key, count, die, back, short }.
  // "key" is where the spent ones are saved in character.used. It is empty if they are never spent.
  function poolsOf(character, sheet) {
    return reachedParts(character).filter(isPool).map((part) => {
      const { count, die } = growTo(part.steps, character.level, sheet.values);
      const recharge = RECHARGE[part.back];
      return {
        id: part.id,
        pool: part.title,
        key: recharge ? "custom:" + part.id : "",
        count: Math.min(999, Math.max(0, sheet.tune("uses:" + part.title, count))),
        die: part.type === "pool" && part.kind === "dice" ? die : 0,
        back: recharge?.text || "",
        short: recharge?.short || 0,
      };
    });
  }

  // Gives back what returns after a "short" or "long" rest, and returns the names.
  function rest(character, length) {
    const names = [];
    for (const part of reachedParts(character).filter(isPool)) {
      const key = "custom:" + part.id;
      const back = RECHARGE[part.back]?.[length];
      const used = character.used[key] || 0;
      if (!used || !back) continue;
      character.used[key] = back === "all" ? 0 : Math.max(0, used - back);
      names.push(part.title);
    }
    return names;
  }

  // ---------- Rolls ----------

  // Fills in a roll such as "2d6 + wis", which becomes "2d6 + 3". The number of dice can be
  // worked out too, as in "(level / 2)d6". The word "die" stands for a die with that many
  // sides, as in "die + dex". Returns null if the text isn't a roll.
  function roll(text, values, die = 0) {
    const plain = evaluate(text, values);
    if (plain !== null) return String(plain);

    // Cut it at every + and −, except inside brackets.
    const terms = [];
    let depth = 0;
    let sign = 1;
    let term = "";
    for (const character of text.toLowerCase().replaceAll("−", "-")) {
      if (character === "(") depth++;
      if (character === ")") depth--;
      if (depth || !"+-".includes(character)) {
        term += character;
        continue;
      }
      if (term.trim()) {
        terms.push([sign, term.trim()]);
        sign = 1;
      }
      if (character === "-") sign = -sign;
      term = "";
    }
    terms.push([sign, term.trim()]);

    let number = 0;
    const dice = [];
    for (const [plus, part] of terms) {
      const [, amount, sides] = part.match(/^(.*?)[\s*×]*(?:d(\d+)|die|dice)$/) || [];
      const count = evaluate(amount === undefined ? part : amount || "1", values);
      if (count === null) return null;
      if (amount === undefined) number += plus * count;
      else if (!Number(sides || die)) return null;
      else if (count > 0) dice.push([plus, count + "d" + (sides || die)]);
    }
    if (number || !dice.length) dice.push([Math.sign(number) || 1, String(Math.abs(number))]);
    return dice.map(([plus, part], index) => (index ? (plus < 0 ? " − " : " + ") : plus < 0 ? "−" : "") + part).join("");
  }

  // Tries a roll with a 1 for every word, just to see if it can be read.
  const isRoll = (text) => roll(text, { level: 1, proficiency: 1, speed: 1, ...Object.fromEntries(Object.keys(RULES.abilities).map((key) => [key, 1])) }, 6) !== null;

  // ---------- The Actions tab ----------

  const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

  // What to roll for an ability, such as "DC 14 Dex, 2d6 + 3 fire".
  function badgeOf(part, character, sheet, die) {
    const badge = [];
    const bonus = evaluate(part.bonus, sheet.values) || 0;
    if (part.check === "attack") badge.push(window.CHARACTER.signed(bonus - 2 * character.health.exhaustion) + " to hit");
    else if (part.check) badge.push("DC " + sheet.tune("featureDC", bonus) + " " + RULES.abilities[part.check].slice(0, 3));

    const amount = roll(part.amount, sheet.values, die) ?? part.amount;
    if (part.gives === "damage") badge.push(amount + " " + part.damage + (part.half && part.check && part.check !== "attack" ? " (half on a save)" : ""));
    if (part.gives === "healing") badge.push(amount + " Hit Points");
    if (part.gives === "temp") badge.push(amount + " Temporary Hit Points");
    if (part.gives === "effect") badge.push(part.effect);
    return badge.filter(Boolean).join(", ");
  }

  // The number in front of dice or points, such as "4d10" or "5 points".
  const poolBadge = ({ count, die }) => (die ? count + "d" + die : count + (count === 1 ? " point" : " points"));

  // What the subclass adds to the Actions tab. "currencies" is everything the character
  // can spend, from ACTIONS. "cost" is only there if the action spends one of those. Its
  // "known" is false if this character doesn't have that currency.
  function actionsFor(character, sheet, currencies) {
    const pools = poolsOf(character, sheet);
    const own = (part) => pools.find((entry) => entry.id === part.id);

    return reachedParts(character).flatMap((part) => {
      const base = { id: part.id, name: part.title, text: part.text, markdown: true };
      if (part.type === "pool") {
        const pool = own(part);
        return [{ ...base, type: "other", badge: poolBadge(pool), uses: pool.key && pool.count > 0 ? pool : null }];
      }
      if (part.type !== "ability") return [];

      const entry = { ...base, type: part.where };
      let die = 0;
      if (part.cost === "uses") entry.uses = own(part)?.count > 0 ? own(part) : null;
      if (part.cost === "currency") {
        // Dice that are never spent can still be named, to roll one of them.
        const currency = currencies.find((other) => sameName(other.pool, part.currency));
        const unspent = pools.find((other) => !other.key && sameName(other.pool, part.currency));
        die = (currency || unspent)?.die || 0;
        entry.uses = currency || null;
        if (!unspent) entry.cost = { name: currency?.pool || part.currency, amount: Math.max(0, evaluate(part.price, sheet.values) || 0), known: Boolean(currency) };
      }
      return [{ ...entry, badge: badgeOf(part, character, sheet, die) }];
    });
  }

  // ---------- Choosing from lists ----------

  const partsOf = (subclass) => (subclass?.levels || []).flatMap((entry) => entry.parts);
  const listsOf = (subclass) => partsOf(subclass).filter((part) => part.type === "list");
  const findList = (subclass, id) => listsOf(subclass).find((part) => part.id === id);

  // What can be chosen for a pick: { options, picked, wanted }. An option that was already
  // chosen at another level isn't offered again.
  function choicesFor(character, pick) {
    const all = findList(chosen(character), pick.list)?.options || [];
    const elsewhere = reachedParts(character)
      .filter((part) => part.type === "pick" && part.list === pick.list && part.id !== pick.id)
      .flatMap((part) => character.picks[part.id] || []);
    const options = all.filter((option) => !elsewhere.includes(option.id));
    const picked = options.filter((option) => character.picks[pick.id]?.includes(option.id)).slice(0, pick.count);
    return { options, picked, wanted: Math.min(pick.count, options.length) };
  }

  window.SUBCLASS = {
    FIRST_LEVEL, blank, blankLevel, blankOption, blankStep, blankPart, complete, chosen, builtIn, reachedLevels, titleOf,
    namesAt, effectsOf, poolsOf, rest, isRoll, actionsFor, partsOf, listsOf, findList, choicesFor,
  };
})();
