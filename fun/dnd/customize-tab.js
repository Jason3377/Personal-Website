// The Customization tab on the character sheet: a list of everything homemade, the
// form to make or change one, and the backstory.
//
// What a customization is made of, and how it changes the numbers, is in
// customization.js. app.js calls CUSTOMIZE_TAB(helpers) once and gets back the
// function that draws the tab, like the other tabs.
window.CUSTOMIZE_TAB = function ({ el, fill, field, number, button, card, useButtons, attackNumbers }) {
  const RULES = window.RULES;
  const CUSTOM = window.CUSTOM;
  const BUTTONS = window.BUTTONS;
  const MARKDOWN = window.MARKDOWN;
  const { setWorn } = window.CHARACTER;

  const GROUPS = { feat: "Feats", weapon: "Weapons", armor: "Armor", item: "Items" };
  const ACTION_TYPES = [["action", "Action"], ["bonus", "Bonus action"], ["reaction", "Reaction"], ["other", "Other"]];
  const DAMAGE_TYPES = ["Acid", "Bludgeoning", "Cold", "Fire", "Force", "Lightning", "Necrotic", "Piercing", "Poison", "Psychic", "Radiant", "Slashing", "Thunder"];
  const PROPERTIES = Object.keys(RULES.weaponProperties).filter((name) => name !== "Range");
  const MARKDOWN_HINT = "You can use Markdown: **bold**, *italic*, # Title, - list, > quote and [link](https://…).";

  // What is being written right now, as { character: id, entry } or { character: id, text }.
  // It is kept here, so that redrawing the sheet doesn't lose anything half written.
  let openForm = null;
  let openStory = null;

  // ---------- Form controls that write into an object ----------

  // A text box, or a larger one when "rows" is given.
  function text(id, object, key, attrs) {
    const node = el(attrs?.rows ? "textarea" : "input", { id, autocomplete: "off", ...attrs });
    node.value = object[key];
    node.addEventListener("input", () => { object[key] = node.value; });
    return node;
  }

  // A menu. "options" holds [value, label] pairs, or { group: pairs } for a menu with titles.
  function menu(id, object, key, options, onchange, attrs) {
    const list = (pairs) => pairs.map(([value, label]) => el("option", { value }, label));
    const node = el("select", { id, ...attrs }, Array.isArray(options)
      ? list(options)
      : Object.entries(options).filter(([, pairs]) => pairs.length).map(([label, pairs]) => el("optgroup", { label }, list(pairs))));
    node.value = object[key];
    node.addEventListener("change", () => {
      object[key] = node.value;
      onchange?.();
    });
    return node;
  }

  function tick(id, object, key, label, onchange) {
    const node = el("input", { type: "checkbox", id });
    node.checked = object[key];
    node.addEventListener("change", () => {
      object[key] = node.checked;
      onchange?.();
    });
    return el("label", { class: "tick" }, node, " " + label);
  }

  const wide = (node) => { node.classList.add("wide"); return node; };

  // ---------- The tab ----------

  return function customizeTab(character, sheet, tools) {
    const box = el("div", { class: "customize" });

    // Draws the tab, and puts the cursor where it was or on the part with this id.
    function draw(focusId = document.activeElement?.id) {
      fill(box, openForm?.character === character.id ? form(openForm.entry) : [
        el("p", { class: "hint" }, "Make your own feats, weapons, armor and items. They can change any number on this sheet, have limited uses, and add actions. A filled button means it counts."),
        el("div", { class: "actions add-custom" }, Object.entries(CUSTOM.KINDS).map(([kind, label]) =>
          button("New " + label.toLowerCase(), () => openEntry(CUSTOM.blank(kind)), { id: "new-" + kind }))),
        overview(),
        backstory(),
      ]);
      if (focusId) document.getElementById(focusId)?.focus({ preventScroll: true });
    }

    // Opens the form with a copy, so that Cancel really changes nothing.
    function openEntry(entry) {
      openForm = { character: character.id, entry: structuredClone(entry) };
      draw("custom-name");
      box.scrollIntoView({ block: "start" });
    }

    function closeForm(focusId) {
      openForm = null;
      draw(focusId);
      box.scrollIntoView({ block: "start" });
    }

    // ---------- List ----------

    function overview() {
      const groups = Object.entries(GROUPS).map(([kind, title]) => [title, character.custom.filter((entry) => entry.kind === kind)]);
      return [
        !character.custom.length && el("p", {}, "Nothing homemade yet."),
        groups.filter(([, entries]) => entries.length).map(([title, entries]) => [
          el("h2", { class: "group" }, title),
          el("ul", { class: "belongings" }, entries.map(row)),
        ]),
      ];
    }

    function row(entry) {
      const verb = { feat: "Use", weapon: "Hold", armor: "Wear", item: "Use" }[entry.kind];
      const toggle = BUTTONS.yesNo(verb + " " + entry.name, entry.worn, (yes) => tools.change((saved) => {
        const same = saved.custom.find((other) => other.id === entry.id);
        if (same) setWorn(saved, same, yes);
      }));
      toggle.id = "custom-on-" + entry.id;

      const uses = CUSTOM.usesOf(entry, sheet.values);
      const actions = entry.actions.map((action) => (action.name || entry.name) + " (" + ACTION_TYPES.find(([type]) => type === action.type)[1].toLowerCase() + ")");
      return el("li", {},
        toggle,
        el("div", { class: "grow" },
          el("strong", {}, entry.name),
          entry.kind === "weapon" && attackNumbers(sheet.attackWith(entry)),
          el("p", { class: "hint" }, [...CUSTOM.facts(entry), ...entry.effects.map(CUSTOM.describe)].join(" · ")),
          uses && el("div", { class: "uses" },
            useButtons("custom-use-" + entry.id, uses.pool, uses.count, Math.min(uses.count, character.used[uses.key] || 0),
              (nowUsed) => tools.change((saved) => { saved.used[uses.key] = nowUsed; })),
            el("p", { class: "hint" }, uses.back)),
          actions.length > 0 && el("p", { class: "hint" }, "In the Actions tab: " + actions.join(", ")),
          entry.text && MARKDOWN.render(entry.text)),
        el("div", { class: "row-buttons" },
          button("Edit", () => openEntry(entry), { id: "custom-edit-" + entry.id, "aria-label": "Edit " + entry.name }),
          button("Delete", () => remove(entry), { "aria-label": "Delete " + entry.name })));
    }

    function remove(entry) {
      if (!confirm("Delete " + entry.name + "? This can't be undone.")) return;
      tools.change((saved) => {
        saved.custom = saved.custom.filter((other) => other.id !== entry.id);
        delete saved.used[CUSTOM.usesKey(entry)];
      });
    }

    // ---------- Form ----------

    function form(entry) {
      const isNew = !entry.id;
      return el("form", { novalidate: true, onsubmit: (event) => { event.preventDefault(); saveEntry(entry); } },
        el("h2", { class: "form-title" }, (isNew ? "New " : "Edit ") + CUSTOM.KINDS[entry.kind].toLowerCase()),
        card("Basics", "main", el("div", { class: "fields" },
          field("Title", text("custom-name", entry, "name", { maxlength: 80 }), entry.kind === "feat"
            ? "Shown in the Main tab."
            : "Shown in the Inventory tab" + (entry.kind === "weapon" ? ", and in the Actions tab while you hold it." : ".")),
          field("Kind", menu("custom-kind", entry, "kind", Object.entries(CUSTOM.KINDS), () => draw())),
          wide(field("Description", text("custom-text", entry, "text", { rows: 5 }), MARKDOWN_HINT)))),
        entry.kind === "weapon" && card("Weapon", "actions", weaponFields(entry)),
        entry.kind === "armor" && card("Armor", "main", armorFields(entry)),
        card("Changes to your numbers", "abilities", effectFields(entry)),
        card("Limited uses", "skills", usesFields(entry)),
        card("Actions", "actions", actionFields(entry)),
        el("p", { class: "error", id: "custom-problem", role: "alert" }),
        el("div", { class: "actions" },
          el("button", { type: "submit", class: "primary" }, "Save " + CUSTOM.KINDS[entry.kind].toLowerCase()),
          button("Cancel", () => closeForm(isNew ? "new-" + entry.kind : "custom-edit-" + entry.id))));
    }

    // A menu that fills in the numbers of something from the rules, to start from there.
    function startFrom(list, copy) {
      const choice = { name: "" };
      const node = menu("custom-start", choice, "name", [["", "Choose"], ...Object.keys(list).map((name) => [name, name])], () => {
        if (choice.name) copy(list[choice.name]);
        draw();
      });
      return field("Copy the numbers of", node, "Optional. Fills in this category, and you can change everything after.");
    }

    function weaponFields(entry) {
      const weapon = entry.weapon;
      const has = (name) => weapon.properties.includes(name);
      const copy = (from) => Object.assign(weapon, {
        type: from.type, ranged: from.ranged, damage: from.damage, kind: from.kind, mastery: from.mastery || "",
        properties: PROPERTIES.filter((name) => from.properties.includes(name)),
        range: from.properties.match(/Range (\d+\/\d+)/)?.[1] || "",
        versatile: from.properties.match(/Versatile \((\w+)\)/)?.[1] || weapon.versatile,
      });
      const shape = { ranged: weapon.ranged ? "yes" : "" };
      return el("div", { class: "fields" },
        startFrom(RULES.weapons, copy),
        field("Melee or ranged", menu("weapon-ranged", shape, "ranged", [["", "Melee"], ["yes", "Ranged"]], () => { weapon.ranged = shape.ranged === "yes"; })),
        field("Damage", text("weapon-damage", weapon, "damage", { maxlength: 20 }), "Dice such as 1d8 or 2d6, without modifiers."),
        field("Damage type", menu("weapon-kind", weapon, "kind", DAMAGE_TYPES.map((name) => [name.toLowerCase(), name]))),
        field("Extra damage", text("weapon-extra", weapon, "extra", { maxlength: 60 }), "Optional, such as 1d6 fire. It is shown next to the damage."),
        field("Magic bonus", number("weapon-bonus", weapon.bonus, -20, 20, (value) => { weapon.bonus = value; }), "Added to hit and to damage."),
        field("Ability", menu("weapon-ability", weapon, "ability", [["", "Normal rules (Strength or Dexterity)"], ...Object.entries(RULES.abilities)])),
        field("Range in feet", text("weapon-range", weapon, "range", { maxlength: 9 }), "Optional, normal and long, such as 20/60."),
        field("Mastery", menu("weapon-mastery", weapon, "mastery", [["", "None"], ...Object.keys(RULES.masteries).map((name) => [name, name])])),
        field("Category", menu("weapon-type", weapon, "type", [["simple", "Simple"], ["martial", "Martial"]])),
        has("Versatile") && field("Damage with two hands", text("weapon-versatile", weapon, "versatile", { maxlength: 20 })),
        el("div", { class: "field wide" },
          el("p", { class: "label" }, "Properties"),
          BUTTONS.multiSelect("Properties", PROPERTIES.map((name) => [name, name]), weapon.properties, (chosen) => {
            const redraw = chosen.includes("Versatile") !== has("Versatile");
            weapon.properties = PROPERTIES.filter((name) => chosen.includes(name));
            if (redraw) draw();
          })),
        field("Save against it", menu("weapon-save", weapon, "save", [["", "None"], ...Object.entries(RULES.abilities)], () => draw()), "For a weapon that makes its target roll a save."),
        weapon.save && field("Save DC", text("weapon-save-dc", weapon, "saveDC", { maxlength: 60 }), "A number, or worked out like the amounts below."),
        el("div", { class: "field wide" },
          el("p", { class: "label" }, "What it profits from"),
          tick("weapon-proficient", weapon, "proficient", "Proficiency: add my Proficiency Bonus to hit", () => draw()),
          weapon.proficient && tick("weapon-expertise", weapon, "expertise", "Expertise: add it twice"),
          tick("weapon-add-ability", weapon, "addAbility", "Ability: add my ability modifier to hit and damage"),
          tick("weapon-others", weapon, "others", "Everything else: add bonuses and Advantage from my other items, feats and features (Recommended)")));
    }

    function armorFields(entry) {
      const armor = entry.armor;
      const shield = armor.type === "shield";
      const copy = ({ type, ac, strength = 0, noisy = false }) => Object.assign(armor, { type, ac, strength, noisy });
      return el("div", { class: "fields" },
        startFrom(RULES.armor, copy),
        field("Category", menu("armor-type", armor, "type", [
          ["light", "Light (adds Dexterity)"], ["medium", "Medium (adds Dexterity, up to 2)"], ["heavy", "Heavy (no Dexterity)"], ["shield", "Shield"],
        ], () => {
          // A Shield adds a little, and a suit replaces the whole number, so swap the default.
          if (armor.type === "shield" && armor.ac > 9) armor.ac = 2;
          if (armor.type !== "shield" && armor.ac < 10) armor.ac = 11;
          draw();
        })),
        field(shield ? "Adds to Armor Class" : "Armor Class", number("armor-ac", armor.ac, 0, 99, (value) => { armor.ac = value; })),
        field("Magic bonus", number("armor-bonus", armor.bonus, -20, 20, (value) => { armor.bonus = value; })),
        !shield && field("Strength needed", number("armor-strength", armor.strength, 0, 30, (value) => { armor.strength = value; }), "0 for none. With less, your Speed is 10 feet lower."),
        el("div", { class: "wide" },
          !shield && tick("armor-noisy", armor, "noisy", "Disadvantage on Stealth checks"),
          ["light", "medium"].includes(armor.type) && tick("armor-dexterity", armor, "dexterity", "Add my Dexterity modifier, as far as the category allows"),
          tick("armor-trained", armor, "trained", "Always trained, whatever my class says")));
    }

    // One row per change: which number, what happens to it, and by how much.
    function effectFields(entry) {
      const pools = new Set(window.ACTIONS.actionsFor(character, sheet)
        .filter((action) => action.uses && !action.uses.key.startsWith("custom:")).map((action) => action.uses.pool));
      // Keep a saved choice in the menu, even if this character doesn't have those uses now.
      for (const { target } of entry.effects) if (target.startsWith("uses:")) pools.add(target.slice(5));
      const targets = { "": [["", "Choose what to change"]], ...CUSTOM.targets([...pools]) };

      const rows = entry.effects.map((effect, index) => {
        const named = (label) => ({ "aria-label": label + " of change " + (index + 1) });
        const options = CUSTOM.findTarget(effect.target)?.[2] || ["add", "set", "least"];
        return el("li", {},
          menu("effect-target-" + index, effect, "target", targets, () => {
            const allowed = CUSTOM.findTarget(effect.target)?.[2] || ["add"];
            if (!allowed.includes(effect.how)) effect.how = "add";
            draw();
          }, named("Number")),
          menu("effect-how-" + index, effect, "how", options.map((how) => [how, CUSTOM.HOW[how]]), () => draw(), named("Kind")),
          CUSTOM.needsAmount(effect.how) && text("effect-amount-" + index, effect, "amount", { maxlength: 60, placeholder: "Amount", ...named("Amount") }),
          removeButton("change", entry.effects, index, "add-effect"));
      });
      return [
        el("ul", { class: "items changes" }, rows),
        button("Add a change", () => {
          entry.effects.push({ target: "", how: "add", amount: "" });
          draw("effect-target-" + (entry.effects.length - 1));
        }, { id: "add-effect" }),
        el("p", { class: "hint" }, "An amount is a number such as 2 or -1. It can also be worked out for you: use level, proficiency, speed or an ability such as dex (its modifier), as in “13 + dex”, “2 * level” or “level / 2”. Results are rounded down."),
        el("p", { class: "hint" }, "“At least” only counts when your own number is lower, like a belt that makes your Strength 21."),
      ];
    }

    function usesFields(entry) {
      return el("div", { class: "fields" },
        field("Number of uses", text("uses-count", entry.uses, "count", { maxlength: 60 }), "Leave empty for none. Also takes words, such as proficiency."),
        field("They come back", menu("uses-back", entry.uses, "back", Object.entries(CUSTOM.RECHARGE).map(([key, { label }]) => [key, label]))));
    }

    function actionFields(entry) {
      return [
        entry.actions.map((action, index) => el("fieldset", { class: "note" },
          el("legend", { class: "hidden" }, "Action " + (index + 1)),
          el("div", { class: "fields" },
            field("Where", menu("action-type-" + index, action, "type", ACTION_TYPES)),
            field("Title", text("action-name-" + index, action, "name", { maxlength: 80 }), "Leave empty to use the title from Basics."),
            wide(field("What it does", text("action-text-" + index, action, "text", { rows: 3 })))),
          el("div", { class: "actions" },
            tick("action-spends-" + index, action, "spends", "Spends a limited use"),
            removeButton("action", entry.actions, index, "add-action")))),
        button("Add an action", () => {
          entry.actions.push({ type: "bonus", name: "", text: "", spends: true });
          draw("action-type-" + (entry.actions.length - 1));
        }, { id: "add-action", class: "add-action" }),
        el("p", { class: "hint" }, "Shows up in the Actions tab under Actions, Bonus actions, Reactions or Other."),
      ];
    }

    function removeButton(what, list, index, focusId) {
      return button("×", () => {
        list.splice(index, 1);
        draw(focusId);
      }, { class: "remove", title: "Remove", "aria-label": "Remove " + what + " " + (index + 1) });
    }

    // ---------- Checking and saving the form ----------

    // Returns [what is wrong, id of the box], or nothing if all is well.
    function findProblem(entry) {
      if (!entry.name) return ["Give it a title first.", "custom-name"];
      if (entry.kind === "weapon") {
        const dice = /^\d+(d\d+)?$/;
        if (!dice.test(entry.weapon.damage)) return ["Write the damage as dice, such as 1d8.", "weapon-damage"];
        if (entry.weapon.properties.includes("Versatile") && !dice.test(entry.weapon.versatile)) return ["Write the damage with two hands as dice, such as 1d10.", "weapon-versatile"];
        if (entry.weapon.range && !/^\d+(\/\d+)?$/.test(entry.weapon.range)) return ["Write the range as 60 or as 20/60.", "weapon-range"];
        if (entry.weapon.save && !CUSTOM.isFormula(entry.weapon.saveDC)) return ["Write the save DC as a number, or like 8 + proficiency + str.", "weapon-save-dc"];
      }
      for (const [index, effect] of entry.effects.entries()) {
        if (!effect.target) return ["Choose what to change, or remove that row.", "effect-target-" + index];
        if (CUSTOM.needsAmount(effect.how) && !CUSTOM.isFormula(effect.amount)) {
          return ["“" + effect.amount + "” isn't an amount I can work out. Try a number, or something like 13 + dex.", "effect-amount-" + index];
        }
      }
      if (entry.uses.count && !CUSTOM.isFormula(entry.uses.count)) {
        return ["“" + entry.uses.count + "” isn't a number of uses I can work out. Try 2 or proficiency.", "uses-count"];
      }
    }

    function saveEntry(entry) {
      const tidy = (object, ...keys) => { for (const key of keys) object[key] = object[key].trim(); };
      tidy(entry, "name", "text");
      tidy(entry.weapon, "damage", "versatile", "extra", "range", "saveDC");
      for (const key of ["damage", "versatile"]) entry.weapon[key] = entry.weapon[key].toLowerCase();
      tidy(entry.uses, "count");
      for (const effect of entry.effects) tidy(effect, "amount");
      for (const action of entry.actions) tidy(action, "name", "text");

      const complain = ([message, id]) => {
        document.getElementById("custom-problem").textContent = message;
        document.getElementById(id)?.focus();
      };
      const problem = findProblem(entry);
      if (problem) return complain(problem);

      const isNew = !entry.id;
      const written = { ...entry, id: entry.id || Date.now().toString(36) };
      const done = tools.save((saved) => {
        const position = saved.custom.findIndex((other) => other.id === written.id);
        if (position >= 0) saved.custom[position] = { ...written, worn: saved.custom[position].worn };
        else saved.custom.push(written);
        // A new one counts right away. This also takes off other armor of the same kind.
        const same = saved.custom.find((other) => other.id === written.id);
        if (isNew || same.worn) setWorn(saved, same, true);
      });
      if (!done) return complain(["Your browser didn't allow saving. Private windows and blocked cookies can cause this.", ""]);
      openForm = null;
      tools.redraw();
      document.getElementById("custom-edit-" + written.id)?.focus({ preventScroll: true });
      document.getElementById("panel-customize").scrollIntoView({ block: "start" });
    }

    // ---------- Backstory ----------

    function backstory() {
      const editing = openStory?.character === character.id;
      const problem = el("p", { class: "error", role: "alert" });
      const save = () => {
        const done = tools.save((saved) => { saved.backstory = openStory.text.trim(); });
        if (!done) {
          problem.textContent = "Your browser didn't allow saving. Copy your text somewhere safe before you leave this page.";
          return;
        }
        openStory = null;
        draw("edit-story");
      };
      return el("section", { class: "story" },
        el("h2", { class: "group" }, "Backstory"),
        editing ? [
          field("Your story", text("story-text", openStory, "text", { rows: 14 }), MARKDOWN_HINT),
          problem,
          el("div", { class: "actions" },
            button("Save backstory", save, { class: "primary" }),
            button("Cancel", () => { openStory = null; draw("edit-story"); })),
        ] : [
          character.backstory ? MARKDOWN.render(character.backstory) : el("p", { class: "hint" }, "Nothing written yet."),
          el("div", { class: "actions" }, button(character.backstory ? "Edit backstory" : "Write a backstory", () => {
            openStory = { character: character.id, text: character.backstory };
            draw("story-text");
          }, { id: "edit-story" })),
        ]);
    }

    draw(null);
    return box;
  };
};
