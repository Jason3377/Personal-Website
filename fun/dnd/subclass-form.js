// The form for a homemade subclass, in the builder. What the parts mean is explained in
// subclass.js.
//
// app.js calls SUBCLASS_FORM(helpers) once and gets back { card, findProblem }. The form
// changes the subclass directly, and it is saved together with the character.
window.SUBCLASS_FORM = function ({ el, field, number, button, card, forms }) {
  const RULES = window.RULES;
  const CUSTOM = window.CUSTOM;
  const SUBCLASS = window.SUBCLASS;
  const { text, menu, tick, wide, removeButton, effectFields, effectProblem, tidy } = forms;

  // The buttons under each level, as [text, type, values to start with].
  const ADD = [
    ["Text", "text"],
    ["Changes to numbers", "changes", { effects: [{ target: "", how: "add", amount: "" }] }],
    ["Dice or points", "pool"],
    ["Action", "ability"],
    ["Limited use", "ability", { where: "bonus", cost: "uses" }],
    ["Ability with a cost", "ability", { where: "bonus", cost: "currency" }],
    ["List", "list"],
    ["Choose from a list", "pick"],
  ];
  const NAMES = { text: "Text", changes: "Changes to numbers", pool: "Dice or points", ability: "Action or ability", list: "List", pick: "Choose from a list" };

  const idOf = (part, name) => "part-" + part.id + "-" + name;
  const titleField = (part, hint) => field("Title", text(idOf(part, "title"), part, "title", { maxlength: 80 }), hint);
  const textField = (part, label = "Description", rows = 4) => wide(field(label, text(idOf(part, "text"), part, "text", { rows })));

  // ---------- The card ----------

  // "redraw" draws the builder again and puts the cursor on the part with that id.
  // "onremove" runs when the whole subclass is deleted.
  function subclassCard(character, subclass, redraw, onremove) {
    const known = currencies(character);
    const subclassLevels = RULES.classes[subclass.class].subclassLevels;

    function addLevel() {
      // The next level at which this class gets something, or else just one level more.
      const last = Math.max(0, ...subclass.levels.map((entry) => entry.level));
      const next = subclassLevels.find((level) => level > last) || Math.min(20, last + 1);
      const entry = SUBCLASS.blankLevel(next);
      subclass.levels.push(entry);
      redraw("level-" + entry.id);
    }

    return card("Custom subclass", "features",
      el("div", { class: "fields" },
        field("Title", text("subclass-name", subclass, "name", { maxlength: 60 })),
        wide(field("Description", text("subclass-text", subclass, "text", { rows: 5 }), forms.MARKDOWN_HINT))),
      subclass.levels.map((entry, index) => levelBlock(entry, index)),
      el("div", { class: "actions" },
        button("Add a level", addLevel, { id: "add-level" }),
        button("Delete this subclass", () => {
          if (confirm("Delete " + (subclass.name || "this subclass") + "? It is gone once you save the character.")) onremove();
        })),
      el("p", { class: "hint" }, "A " + subclass.class + " gets something from a subclass at levels " + subclassLevels.join(", ") + ", but you can use any level. What you add counts once your character reaches it."));

    // ---------- One level ----------

    function levelBlock(entry, index) {
      const choice = { level: String(entry.level) };
      const levels = Array.from({ length: 21 - SUBCLASS.FIRST_LEVEL }, (_, step) => String(step + SUBCLASS.FIRST_LEVEL));
      return el("fieldset", { class: "level" },
        el("legend", { class: "hidden" }, "Level " + entry.level),
        el("div", { class: "level-head" },
          el("label", { for: "level-" + entry.id }, "Level"),
          menu("level-" + entry.id, choice, "level", levels.map((level) => [level, level]), () => {
            moveLevel(entry, Number(choice.level));
            redraw();
          }),
          button("Remove level", () => {
            if (entry.parts.length && !confirm("Remove level " + entry.level + " and everything in it?")) return;
            subclass.levels.splice(index, 1);
            redraw("add-level");
          })),
        entry.parts.map((part, at) => el("fieldset", { class: "note" },
          el("div", { class: "part-head" },
            el("legend", {}, NAMES[part.type]),
            removeButton(NAMES[part.type] + " " + (part.title || at + 1), entry.parts, at, "level-" + entry.id, redraw)),
          partFields(part))),
        el("p", { class: "label add-label" }, "Add to level " + entry.level),
        el("div", { class: "add-parts" }, ADD.map(([label, type, start]) => button(label, () => {
          const part = { ...SUBCLASS.blankPart(type, entry.level), ...structuredClone(start || {}) };
          entry.parts.push(part);
          redraw(type === "pick" ? idOf(part, "list") : idOf(part, "title"));
        }, { id: "add-" + type + "-" + label.replaceAll(" ", "-") + "-" + entry.id }))));
    }

    // The first step of dice and uses starts with the level itself, so it moves along.
    function moveLevel(entry, level) {
      for (const part of entry.parts) {
        const first = part.steps?.[0];
        if (first?.level === entry.level) first.level = level;
      }
      entry.level = level;
    }

    // ---------- The parts ----------

    // One row for each level at which the number, or the size of the dice, changes.
    function stepRows(part, dice) {
      const levels = Array.from({ length: 21 - SUBCLASS.FIRST_LEVEL }, (_, step) => step + SUBCLASS.FIRST_LEVEL);
      const sizes = ["4", "6", "8", "10", "12", "20"].map((die) => [die, "d" + die]);
      const rows = part.steps.map((step, index) => {
        const id = (name) => idOf(part, name + "-" + index);
        const named = (label) => ({ "aria-label": label + " in row " + (index + 1) });
        const choice = { level: String(step.level) };
        return el("li", {},
          el("label", { for: id("from") }, "From level"),
          menu(id("from"), choice, "level", levels.map((level) => [String(level), String(level)]), () => { step.level = Number(choice.level); }),
          text(id("count"), step, "count", { maxlength: 60, placeholder: index ? "Same number" : "Number", ...named("Number") }),
          dice && menu(id("die"), step, "die", index ? [["", "Same dice"], ...sizes] : sizes, null, named("Dice")),
          index > 0 && removeButton("row " + (index + 1), part.steps, index, idOf(part, "add-step"), redraw));
      });
      return el("div", { class: "field wide" },
        el("p", { class: "label" }, dice ? "How many, and which dice" : "How many"),
        el("ul", { class: "items steps" }, rows),
        button("Add a level where it changes", () => {
          const last = Math.max(...part.steps.map((step) => step.level));
          part.steps.push(SUBCLASS.blankStep(Math.min(20, last + 1)));
          redraw(idOf(part, "count-" + (part.steps.length - 1)));
        }, { id: idOf(part, "add-step") }),
        el("p", { class: "hint" }, "A number, or something worked out such as proficiency or “level / 2”." + (dice ? " Leave one of them as it was to change only the other: “From level 10, same number, d10” and then “From level 11, 4, same dice”." : "")));
    }

    function partFields(part) {
      const PART_FIELDS = {
        text: (part) => el("div", { class: "fields" }, titleField(part), textField(part, "Text", 6)),

        changes: (part) => [
          el("div", { class: "fields" },
            titleField(part, "Shown on the sheet, such as “Tough as Nails”."),
            textField(part, "Description", 2)),
          el("p", { class: "label" }, "Changes to your numbers"),
          effectFields(part.effects, known.filter((entry) => entry.tunable).map((entry) => entry.pool), redraw, idOf(part, "")),
        ],

        pool: (part) => el("div", { class: "fields" },
          titleField(part, "Abilities can spend it by this name."),
          field("Kind", menu(idOf(part, "kind"), part, "kind", [["dice", "Dice"], ["points", "Points"]], () => redraw())),
          stepRows(part, part.kind === "dice"),
          field("They come back", menu(idOf(part, "back"), part, "back", [...forms.RECHARGE, ["", "They are never spent"]])),
          textField(part)),

        ability: abilityFields,

        list: (part) => el("div", { class: "fields" },
          titleField(part, "Such as “Maneuvers”."),
          textField(part, "Description", 2),
          el("div", { class: "field wide" },
            el("p", { class: "label" }, "Options"),
            part.options.map((option, index) => el("div", { class: "option" },
              text(idOf(option, "title"), option, "title", { maxlength: 80, placeholder: "Title", "aria-label": "Title of option " + (index + 1) }),
              removeButton("option " + (option.title || index + 1), part.options, index, idOf(part, "add-option"), redraw),
              text(idOf(option, "text"), option, "text", { rows: 2, placeholder: "What it does", "aria-label": "Text of option " + (index + 1) }))),
            button("Add an option", () => {
              const option = SUBCLASS.blankOption();
              part.options.push(option);
              redraw(idOf(option, "title"));
            }, { id: idOf(part, "add-option") }),
            el("p", { class: "hint" }, "To let your character choose some of these, add “Choose from a list” to this level or another one."))),

        pick: (part) => {
          const lists = SUBCLASS.listsOf(subclass);
          return el("div", { class: "fields" },
            field("List", menu(idOf(part, "list"), part, "list", [["", lists.length ? "Choose" : "No lists yet"], ...lists.map((list) => [list.id, list.title || "List without a title"])]),
              lists.length ? null : "Add a List first, to this level or another one."),
            field("How many to choose", number(idOf(part, "count"), part.count, 1, 50, (value) => { part.count = value; }), "On top of those from other levels. You choose them in the Feats & subclass tab."),
            titleField(part, "Optional, such as “More maneuvers”."));
        },
      };
      return PART_FIELDS[part.type](part);
    }

    function abilityFields(part) {
      const amountHint = "Such as 2d6 + wis or (level / 2)d8." + (part.cost === "currency" ? " Write “die” for one of the dice it spends, as in “die + dex”." : "");
      return el("div", { class: "fields" },
        titleField(part),
        field("Where", menu(idOf(part, "where"), part, "where", forms.ACTION_TYPES), "The part of the Actions tab it goes to."),
        textField(part),

        field("What it costs", menu(idOf(part, "cost"), part, "cost", [["", "Nothing"], ["uses", "Its own limited uses"], ["currency", "Something else, such as Focus Points"]], () => redraw())),
        part.cost === "uses" && [
          field("Uses come back", menu(idOf(part, "back"), part, "back", forms.RECHARGE)),
          stepRows(part, false),
        ],
        part.cost === "currency" && [
          field("What it spends", text(idOf(part, "currency"), part, "currency", { maxlength: 80, list: idOf(part, "currencies") }), "Pick one from the list, or type a name that doesn't exist yet. The sheet picks it up as soon as it does."),
          el("datalist", { id: idOf(part, "currencies") }, known.map((entry) => el("option", { value: entry.pool }))),
          field("How many", text(idOf(part, "price"), part, "price", { maxlength: 60 })),
        ],

        field("Roll", menu(idOf(part, "check"), part, "check", [["", "None"], ["attack", "You make an attack roll"], ...Object.entries(RULES.abilities).map(([key, name]) => [key, "The target makes a " + name + " save"])], () => {
          // Fill in the usual formula, unless something else was typed.
          if (["", "proficiency + str", "8 + proficiency + str"].includes(part.bonus)) {
            part.bonus = { "": "", attack: "proficiency + str" }[part.check] ?? "8 + proficiency + str";
          }
          redraw();
        })),
        part.check && field(part.check === "attack" ? "Bonus to hit" : "Save DC", text(idOf(part, "bonus"), part, "bonus", { maxlength: 60 }), "Worked out for you. Swap str for the ability you use."),

        field("What it gives", menu(idOf(part, "gives"), part, "gives", [["", "Nothing to roll"], ["damage", "Damage"], ["healing", "Hit Points"], ["temp", "Temporary Hit Points"], ["effect", "An effect"]], () => redraw())),
        ["damage", "healing", "temp"].includes(part.gives) && field("Amount", text(idOf(part, "amount"), part, "amount", { maxlength: 60 }), amountHint),
        part.gives === "damage" && field("Damage type", menu(idOf(part, "damage"), part, "damage", forms.DAMAGE_TYPES)),
        part.gives === "damage" && part.check && part.check !== "attack" && el("div", { class: "wide" }, tick(idOf(part, "half"), part, "half", "Half damage on a successful save")),
        part.gives === "effect" && field("Effect", text(idOf(part, "effect"), part, "effect", { maxlength: 80 }), "In a few words, such as “Prone” or “Speed 0”."));
    }
  }

  // Everything this character can spend at level 20, so that later levels can be planned too.
  function currencies(character) {
    const grown = { ...character, level: 20 };
    return window.ACTIONS.currenciesOf(grown, window.CHARACTER.calculate(grown)).filter((entry) => entry.pool);
  }

  // ---------- Checking the form ----------

  // Tidies up the subclass, and returns [what is wrong, id of the box] or nothing.
  function findProblem(subclass) {
    tidy(subclass, "name", "text");
    if (!subclass.name) return ["Give your subclass a title first.", "subclass-name"];
    subclass.levels.sort((a, b) => a.level - b.level);
    for (const { parts } of subclass.levels) {
      for (const part of parts) {
        const problem = partProblem(part, subclass);
        if (problem) return problem;
      }
    }
  }

  function partProblem(part, subclass) {
    tidy(part, "title", "text");
    if (part.type === "pick") return part.list && SUBCLASS.findList(subclass, part.list) ? null : ["Choose a list, or remove that part.", idOf(part, "list")];
    if (!part.title) return ["Give this part a title.", idOf(part, "title")];

    if (part.type === "changes") {
      for (const effect of part.effects) tidy(effect, "amount");
      return effectProblem(part.effects, idOf(part, ""));
    }
    if (part.type === "list") {
      for (const option of part.options) {
        tidy(option, "title", "text");
        if (!option.title) return ["Give this option a title, or remove it.", idOf(option, "title")];
      }
    }
    if (part.type === "pool" || (part.type === "ability" && part.cost === "uses")) return stepProblem(part);
    if (part.type === "ability") return abilityProblem(part);
  }

  function stepProblem(part) {
    for (const [index, step] of part.steps.entries()) {
      tidy(step, "count");
      if (index === 0 && !step.count) return ["Write how many there are at first.", idOf(part, "count-0")];
      if (step.count && !CUSTOM.isFormula(step.count)) return ["“" + step.count + "” isn't a number I can work out. Try 2 or proficiency.", idOf(part, "count-" + index)];
    }
    return part.type === "ability" ? abilityProblem(part) : null;
  }

  function abilityProblem(part) {
    tidy(part, "bonus", "amount", "effect", "currency", "price");
    if (part.cost === "currency" && !part.currency) return ["Write what this ability spends.", idOf(part, "currency")];
    if (part.cost === "currency" && !CUSTOM.isFormula(part.price)) return ["Write how many it spends, such as 1.", idOf(part, "price")];
    if (part.check && !CUSTOM.isFormula(part.bonus)) return ["Write this as a number, or like 8 + proficiency + str.", idOf(part, "bonus")];
    if (["damage", "healing", "temp"].includes(part.gives) && !SUBCLASS.isRoll(part.amount)) {
      return ["“" + part.amount + "” isn't an amount I can work out. Try something like 2d6 + wis.", idOf(part, "amount")];
    }
  }

  return { card: subclassCard, findProblem };
};
