// The Feats & subclass tab on the character sheet. It shows what every feat and subclass
// feature does, and it is where you choose from the lists of a homemade subclass.
//
// app.js calls FEATURES_TAB(helpers) once and gets back the function that draws the tab.
window.FEATURES_TAB = function ({ el, useButtons, rulesText }) {
  const RULES = window.RULES;
  const CUSTOM = window.CUSTOM;
  const SUBCLASS = window.SUBCLASS;
  const BUTTONS = window.BUTTONS;
  const MARKDOWN = window.MARKDOWN;
  const WHERE = { action: "Action", bonus: "Bonus action", reaction: "Reaction", other: "Other" };

  const markdown = (text) => text && MARKDOWN.render(text);
  const hint = (text) => el("p", { class: "hint" }, text);

  // One feat or feature: its title, a short note next to it, and what it does.
  const feature = (name, note, ...content) => el("section", { class: "perk" },
    name && el("h3", {}, name, note && el("span", { class: "bonus" }, note)), content);

  return function featuresTab(character, sheet, tools) {
    return [
      el("h2", {}, "Feats"),
      feats(),
      el("h2", { class: "group" }, "Subclass"),
      character.level < SUBCLASS.FIRST_LEVEL ? hint("You choose a subclass at level " + SUBCLASS.FIRST_LEVEL + ".")
        : SUBCLASS.chosen(character) ? homemade(SUBCLASS.chosen(character))
          : builtIn(),
    ];

    // ---------- Feats ----------

    function feats() {
      const own = CUSTOM.active(character).filter((entry) => entry.kind === "feat");
      if (!sheet.feats.length && !own.length) return hint("No feats yet. You can make one in the Customization tab.");
      return [
        sheet.feats.map((feat) => feature(feat.name, "", hint("From " + feat.from), el("p", {}, feat.text))),
        own.map((feat) => feature(feat.name, "",
          feat.effects.length > 0 && hint(feat.effects.map(CUSTOM.describe).join(" · ")),
          markdown(feat.text))),
      ];
    }

    // ---------- A subclass from the rules ----------

    function builtIn() {
      const name = SUBCLASS.builtIn(character);
      if (!name) {
        return character.subclass.trim()
          ? [el("h3", { class: "subclass-name" }, character.subclass.trim()), hint("This subclass isn't built in. Use Edit to make it as a custom subclass, or write its features in the Notes tab.")]
          : hint("No subclass chosen yet. Use Edit to pick one or to make your own.");
      }
      const levels = Object.entries(RULES.classes[character.class].subclasses[name].features).filter(([level]) => level <= character.level);
      return [
        el("h3", { class: "subclass-name" }, name),
        levels.map(([level, names]) => [
          el("h2", { class: "group" }, "Level " + level),
          names.map((title) => {
            const text = RULES.findFeature(character.class, title)?.text;
            return feature(title, "", text ? rulesText(text) : hint("Not in the free rules, see your book."));
          }),
        ]),
      ];
    }

    // ---------- A homemade subclass ----------

    function homemade(subclass) {
      const actions = window.ACTIONS.actionsFor(character, sheet).filter((action) => action.id);
      const levels = SUBCLASS.reachedLevels(character);
      const later = subclass.levels.filter((entry) => entry.level > character.level);
      return [
        el("h3", { class: "subclass-name" }, subclass.name),
        markdown(subclass.text),
        levels.map((entry) => [
          el("h2", { class: "group" }, "Level " + entry.level),
          entry.parts.map((part) => drawPart(part, actions.find((action) => action.id === part.id))),
        ]),
        later.length > 0 && el("details", { class: "later" },
          el("summary", {}, "Later levels"),
          el("ul", { class: "levels" }, later.map((entry) => el("li", {},
            el("span", { class: "hint" }, "Level " + entry.level),
            el("span", {}, entry.parts.map((part) => SUBCLASS.titleOf(part, subclass)).filter(Boolean).join(", ") || "Nothing yet"))))),
      ];
    }

    // How each kind of part looks. "action" is what the same part is in the Actions tab.
    function drawPart(subclassPart, subclassAction) {
      const PARTS = {
        text: (part) => feature(part.title, "", markdown(part.text)),
        changes: (part) => feature(part.title, "",
          part.effects.length > 0 && hint(part.effects.map(CUSTOM.describe).join(" · ")),
          markdown(part.text)),
        pool: (part, action) => feature(part.title, action.badge, uses(action), markdown(part.text)),
        ability: (part, action) => feature(part.title, action.badge,
          hint([WHERE[part.where], action.cost && action.cost.amount > 0 && "Costs " + action.cost.amount + " × " + action.cost.name].filter(Boolean).join(" · ")),
          part.cost === "uses" && uses(action),
          markdown(part.text)),
        list: (part) => {
          const picked = SUBCLASS.partsOf(SUBCLASS.chosen(character)).some((other) => other.type === "pick" && other.list === part.id);
          return feature(part.title, "", markdown(part.text),
            el("details", { open: !picked },
              el("summary", {}, "All " + part.options.length + " options"),
              part.options.map((option) => el("div", { class: "choice" }, el("strong", {}, option.title), markdown(option.text)))));
        },
        pick,
      };
      return PARTS[subclassPart.type](subclassPart, subclassAction);
    }

    // Round buttons for what is spent, as in the Actions tab.
    function uses(action) {
      if (!action.uses) return null;
      const { pool, count, back } = action.uses;
      return el("div", { class: "uses" },
        useButtons("feature-use-" + action.id, pool, count, window.ACTIONS.spentOf(character, action.uses),
          (spent) => tools.change((saved) => window.ACTIONS.setSpent(saved, action.uses, spent))),
        hint(back));
    }

    // ---------- Choosing from a list ----------

    function pick(part) {
      const subclass = SUBCLASS.chosen(character);
      const { options, picked, wanted } = SUBCLASS.choicesFor(character, part);
      const full = picked.length >= wanted;

      function row(option) {
        const on = picked.includes(option);
        const toggle = BUTTONS.yesNo("Choose " + option.title, on, (yes) => tools.change((saved) => {
          const others = picked.map((entry) => entry.id).filter((id) => id !== option.id);
          saved.picks[part.id] = yes ? [...others, option.id] : others;
        }));
        toggle.id = "pick-" + part.id + "-" + option.id;
        toggle.disabled = full && !on;
        return el("li", {}, toggle, el("div", { class: "grow" }, el("strong", {}, option.title), markdown(option.text)));
      }

      const rest = options.filter((option) => !picked.includes(option));
      return feature(SUBCLASS.titleOf(part, subclass), picked.length + " of " + wanted + " chosen",
        part.title && hint("From " + SUBCLASS.findList(subclass, part.list)?.title),
        picked.length > 0 && el("ul", { class: "belongings" }, picked.map(row)),
        rest.length > 0 && el("details", { open: !full },
          el("summary", {}, full ? "Other options" : "Choose " + (wanted - picked.length) + " more"),
          full && hint("To swap, switch one of yours off first."),
          el("ul", { class: "belongings" }, rest.map(row))),
        !options.length && hint("This list has nothing left to choose."));
    }
  };
};
