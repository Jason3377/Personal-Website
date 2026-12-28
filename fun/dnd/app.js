// The three screens: the list of saved characters, the builder and the sheet.
// The address decides which one is shown: #list, #new, #edit-<id> or #sheet-<id>.
// On the sheet it also holds the open tab, for example #sheet-<id>/skills.
(function () {
  const RULES = window.RULES;
  const { blank, calculate, score, bonusFor, backgroundBonuses, expertiseCount, findArmor, findWeapon, findMagicItem, withoutBrackets, belongings, armorOf, setWorn, totalGold, signed, modifier } = window.CHARACTER;
  const { actionsFor, spentOf, setSpent } = window.ACTIONS;
  const { spellsFor, castingFor, suggestions } = window.SPELLS;
  const CUSTOM = window.CUSTOM;
  const SUBCLASS = window.SUBCLASS;
  const MARKDOWN = window.MARKDOWN;
  const BUTTONS = window.BUTTONS;
  const ICONS = window.ICONS;
  const app = document.getElementById("app");
  const STORAGE = "dnd-characters";
  const OTHER = "Other";
  let draft = null; // the character being edited in the builder

  // ---------- Saving in the browser ----------

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE)) || [];
      // Fill in anything an older save is missing.
      return saved.map((entry) => ({
        ...blank(), ...entry,
        notes: readNotes(entry.notes),
        health: { ...blank().health, ...entry.health },
        custom: (entry.custom || []).map(CUSTOM.complete),
        subclasses: (entry.subclasses || []).map(SUBCLASS.complete),
      }))
        .filter((entry) => RULES.classes[entry.class]);
    } catch {
      return [];
    }
  }

  // Notes used to be one piece of text. Keep it as the first note.
  function readNotes(notes) {
    if (Array.isArray(notes)) return notes;
    return notes?.trim() ? [{ id: "first", title: "", text: notes.trim() }] : [];
  }

  function store(characters) {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(characters));
      return true;
    } catch {
      return false;
    }
  }

  // ---------- Small helpers for building the page ----------

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) {
      if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else if (typeof value === "boolean") node.toggleAttribute(key, value);
      else if (value != null) node.setAttribute(key, value);
    }
    return fill(node, children);
  }

  // Replaces what is inside a part of the page. Leaves out anything empty.
  function fill(node, ...children) {
    node.replaceChildren(...children.flat(Infinity).filter((child) => child != null && child !== false));
    return node;
  }

  function icon(name) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    node.setAttribute("viewBox", "0 0 24 24");
    node.setAttribute("class", "icon");
    node.setAttribute("aria-hidden", "true");
    node.innerHTML = ICONS[name];
    return node;
  }

  // A category in the builder: a wooden plank with its name, and a panel under it.
  function card(title, iconName, ...children) {
    return el("section", { class: "card" },
      el("h2", { class: "plank" }, icon(iconName), title),
      el("div", { class: "page" }, children));
  }

  const button = (text, onclick, attrs) => el("button", { type: "button", onclick, ...attrs }, text);

  function field(label, control, hint) {
    return el("div", { class: "field" }, el("label", { for: control.id }, label), control, hint && el("p", { class: "hint" }, hint));
  }

  // A box you type in. It changes the draft without redrawing the page.
  function input(key, attrs) {
    const node = el(attrs?.rows ? "textarea" : "input", { id: key, autocomplete: "off", ...attrs });
    node.value = draft[key];
    node.addEventListener("input", () => { draft[key] = node.value; });
    return node;
  }

  // A number box: ignores what doesn't fit, and corrects itself when you leave it.
  function number(id, value, min, max, onchange) {
    const node = el("input", { id, type: "number", inputmode: "numeric", min, max, step: 1 });
    node.value = value;
    const read = () => Math.min(max, Math.max(min, Math.round(Number(node.value) || 0)));
    node.addEventListener("input", () => onchange(read()));
    node.addEventListener("change", () => { if (node.value !== "") node.value = read(); });
    return node;
  }

  // Form controls for homemade things, shared by the builder and the Customization tab.
  const forms = window.FORMS({ el, button });
  const subclassForm = window.SUBCLASS_FORM({ el, field, number, button, card, forms });

  // A list to pick from. "apply" runs after the draft changed, then the builder is redrawn.
  function select(key, options, placeholder, apply) {
    const node = el("select", { id: key },
      placeholder && el("option", { value: "" }, placeholder),
      options.map((option) => el("option", { value: option.value ?? option }, option.label ?? option)));
    node.value = draft[key];
    node.addEventListener("change", () => {
      draft[key] = typeof draft[key] === "number" ? Number(node.value) : node.value;
      apply?.();
      drawBuilder();
    });
    return node;
  }

  // ---------- Builder ----------

  const isOther = { species: false, background: false, subclass: false }; // "Other" picked, name may still be empty

  function openBuilder(character) {
    draft = structuredClone(character);
    isOther.species = !draft.species && draft.customSpecies !== "";
    isOther.background = !draft.background && draft.customBackground !== "";
    isOther.subclass = draft.subclass.trim() !== "" && !draft.subclassId && !SUBCLASS.builtIn(draft);
    drawBuilder();
  }

  function suggestScores() {
    Object.keys(RULES.abilities).forEach((ability, index) => {
      draft.scores[ability] = RULES.classes[draft.class].suggested[index];
    });
  }

  const names = (list) => Object.keys(list).map((name) => el("option", { value: name }, name));

  // The backgrounds, with those of each other book under its title.
  function backgroundsByBook() {
    const books = {};
    for (const [name, { source }] of Object.entries(RULES.backgrounds)) {
      const book = source.startsWith("SRD") ? "Player's Handbook" : source;
      books[book] = { ...books[book], [name]: true };
    }
    return Object.entries(books).map(([book, list]) => el("optgroup", { label: book }, names(list)));
  }

  // Species and background lists, with "Other" for options that aren't built in.
  function originSelect(key, customKey, apply) {
    const node = el("select", { id: key },
      el("option", { value: "" }, "Choose"),
      key === "species" ? names(RULES.species) : backgroundsByBook(),
      el("option", { value: OTHER }, "Other (type it in)"));
    node.value = isOther[key] ? OTHER : draft[key];
    node.addEventListener("change", () => {
      isOther[key] = node.value === OTHER;
      draft[key] = isOther[key] ? "" : node.value;
      if (!isOther[key]) draft[customKey] = "";
      apply();
      drawBuilder();
    });
    return node;
  }

  // Draws the builder, and puts the cursor where it was or on the part with this id.
  function drawBuilder(focusId) {
    const focused = focusId || document.activeElement?.id;
    const scroll = window.scrollY;
    app.replaceChildren(
      el("form", { novalidate: true, onsubmit: save },
        el("div", { class: "page title" },
          el("h1", {}, draft.id ? "Edit character" : "New character"),
          el("p", {}, "Rules: 2024 Dungeons & Dragons. Fill in the first two categories and add the rest whenever you like. Notes have their own tab once the character is saved.")),
        card("Basics", "main", basics()),
        homemadeSubclass(),
        card("Origin", "origin", origin()),
        card("Ability scores", "abilities", abilityScores()),
        card("Skills", "skills", skillPicker()),
        card("Inventory", "inventory", inventory()),
        card("Spells", "spells", spellPicker()),
        el("p", { class: "error", id: "problem", role: "alert" }),
        el("div", { class: "actions" },
          el("button", { type: "submit", class: "primary" }, "Save character"),
          el("a", { href: draft.id ? "#sheet-" + draft.id : "#list" }, "Cancel"))));
    if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
    window.scrollTo(0, scroll);
  }

  function basics() {
    const job = RULES.classes[draft.class];
    const order = RULES.orders[draft.class];
    const untouched = Object.values(draft.scores).every((value) => value === 10) ||
      Object.values(RULES.classes).some((entry) => entry.suggested.join() === Object.values(draft.scores).join());
    const override = (key, label) => field(label, input(key, { type: "number", inputmode: "numeric", min: 1, max: 999 }), "Leave empty to work it out for you.");
    return el("div", { class: "fields" },
      field("Name", input("name", { maxlength: 60 })),
      field("Class", select("class", Object.keys(RULES.classes), "Choose", () => {
        draft.order = "";
        chooseSubclass("");
        if (draft.class && untouched) suggestScores();
      })),
      field("Level", select("level", Array.from({ length: 20 }, (_, index) => index + 1))),
      job && draft.level >= SUBCLASS.FIRST_LEVEL && field("Subclass", subclassSelect(job), SUBCLASS.chosen(draft) && "You can change it below, under Custom subclass."),
      job && draft.level >= SUBCLASS.FIRST_LEVEL && isOther.subclass && field("Subclass name", input("subclass", { maxlength: 60 }),
        "Only the name. To add what it does, create a custom subclass instead."),
      order && field(order.label, select("order", Object.keys(order.options), "Choose")),
      field("Alignment", select("alignment", RULES.alignments, "Choose")),
      override("hitPoints", "Hit Point maximum"),
      override("armorClass", "Armor Class"));
  }

  // ---------- Subclass ----------

  // The menu holds "own:" and an id for a homemade subclass, or the name of a built-in one.
  const NEW_SUBCLASS = "new";
  const OWN = "own:";

  function chooseSubclass(value) {
    isOther.subclass = value === OTHER;
    draft.subclassId = "";
    draft.subclass = "";
    if (value === NEW_SUBCLASS) {
      const subclass = SUBCLASS.blank(draft.class);
      draft.subclasses.push(subclass);
      draft.subclassId = subclass.id;
    } else if (value.startsWith(OWN)) draft.subclassId = value.slice(OWN.length);
    else if (value !== OTHER) draft.subclass = value;
  }

  function subclassSelect(job) {
    const own = draft.subclasses.filter((entry) => entry.class === draft.class);
    const node = el("select", { id: "subclass-choice" },
      el("option", { value: "" }, "Choose"),
      el("optgroup", { label: "Homemade" },
        own.map((entry) => el("option", { value: OWN + entry.id }, entry.name || "Custom subclass without a title")),
        el("option", { value: NEW_SUBCLASS }, "Create a custom subclass")),
      el("optgroup", { label: draft.class }, names(job.subclasses)),
      el("option", { value: OTHER }, "Other (type it in)"));
    node.value = isOther.subclass ? OTHER : draft.subclassId ? OWN + draft.subclassId : SUBCLASS.builtIn(draft) || "";
    node.addEventListener("change", () => {
      const isNew = node.value === NEW_SUBCLASS;
      chooseSubclass(node.value);
      drawBuilder(isNew ? "subclass-name" : undefined);
      if (isNew) document.getElementById("subclass-name").scrollIntoView({ block: "center" });
    });
    return node;
  }

  // The form for the homemade subclass, if one is chosen.
  function homemadeSubclass() {
    const subclass = SUBCLASS.chosen(draft);
    return subclass ? subclassForm.card(draft, subclass, drawBuilder, () => {
      draft.subclasses = draft.subclasses.filter((entry) => entry !== subclass);
      chooseSubclass("");
      drawBuilder("subclass-choice");
    }) : null;
  }

  function origin() {
    const species = RULES.species[draft.species];
    const background = RULES.backgrounds[draft.background];
    const choices = species?.choice && (species.choice.feat ? RULES.featsIn("origin") : Object.keys(species.choice.options));
    return el("div", { class: "fields" },
      field("Species", originSelect("species", "customSpecies", () => {
        draft.speciesChoice = "";
        draft.size = RULES.species[draft.species]?.sizes[0] || "";
      })),
      isOther.species && field("Species name", input("customSpecies", { maxlength: 60 }),
        "Traits aren't built in for this one, so add them in the Notes tab. Speed is set to 30 feet."),
      isOther.species && field("Creature type", input("creatureType", { maxlength: 60 }), "Such as Humanoid, Fey or Construct."),
      choices && field(species.choice.label, select("speciesChoice", choices, "Choose")),
      species?.sizes.length > 1 && field("Size", select("size", species.sizes)),
      field("Background", originSelect("background", "customBackground", () => {
        draft.backgroundBonus = backgroundBonuses(draft.background)[0]?.value || "";
      }), background && "Gives " + background.skills.join(", ") + " and the feat " + background.feat + "."),
      isOther.background && field("Background name", input("customBackground", { maxlength: 60 }),
        "Add its ability increases in the Extra column, and tick its skills yourself."),
      background && field("Background ability increase", select("backgroundBonus", backgroundBonuses(draft.background))),
      field("Languages", input("languages", { maxlength: 200 }), "Common plus two more."));
  }

  function abilityScores() {
    const rows = Object.entries(RULES.abilities).map(([ability, name]) => {
      const total = el("output", { class: "total" });
      const update = () => {
        const value = score(draft, ability);
        total.replaceChildren(el("strong", {}, String(value)), " (" + signed(modifier(value)) + ")");
      };
      const label = (id, text) => el("label", { for: id, class: "hidden" }, name + ": " + text);
      const bonus = bonusFor(draft, ability);
      update();
      return el("tr", {},
        el("th", { scope: "row" }, name.slice(0, 3), el("span", { class: "rest" }, name.slice(3))),
        el("td", {}, label("score-" + ability, "score"), number("score-" + ability, draft.scores[ability], 1, 20, (value) => {
          draft.scores[ability] = value;
          update();
        })),
        el("td", {}, bonus ? "+" + bonus : "–"),
        el("td", {}, label("extra-" + ability, "extra"), number("extra-" + ability, draft.extra[ability], 0, 20, (value) => {
          draft.extra[ability] = value;
          update();
        })),
        el("td", {}, total));
    });
    const job = RULES.classes[draft.class];
    return [
      el("table", { class: "scores" },
        el("thead", {}, el("tr", {}, ["Ability", "Score", "Origin", "Extra", "Total"].map((text) => el("th", { scope: "col" }, text)))),
        el("tbody", {}, rows)),
      el("p", { class: "hint" }, "Extra is for increases from feats, such as Ability Score Improvement at level 4."),
      job && button("Use the suggested scores for a " + draft.class, () => { suggestScores(); drawBuilder(); }, { id: "suggest" }),
    ];
  }

  function skillPicker() {
    const job = RULES.classes[draft.class];
    if (!job) return el("p", {}, "Choose a class first.");
    const fixed = RULES.backgrounds[draft.background]?.skills || [];
    const extra = RULES.species[draft.species]?.extraSkills;
    const skilled = draft.species === "Human" && draft.speciesChoice === "Skilled";
    const experts = expertiseCount(draft);

    // Forget picks that no longer apply, for example after changing background.
    draft.skills = draft.skills.filter((skill) => !fixed.includes(skill));
    draft.expertise = draft.expertise.filter((skill) => fixed.includes(skill) || draft.skills.includes(skill));

    const wanted = job.skillCount + (extra?.count || 0);
    const parts = [job.skillCount + (job.skills === "any" ? " of any kind" : " marked with a dot") + " for " + draft.class, extra?.text].filter(Boolean);
    const toggle = (list, skill) => (event) => {
      draft[list] = event.target.checked ? [...draft[list], skill] : draft[list].filter((entry) => entry !== skill);
      drawBuilder();
    };
    return [
      el("p", {}, "Choose " + wanted + ": " + parts.join(", plus ") + ". ",
        el("strong", {}, "Chosen: " + draft.skills.length + " of " + wanted + ".")),
      skilled && el("p", { class: "hint" }, "Skilled also gives you three more skills or tools. Tick the skills here."),
      experts > 0 && el("p", {}, "Expertise doubles your bonus. Choose " + experts + ". ",
        el("strong", {}, "Chosen: " + draft.expertise.length + " of " + experts + ".")),
      el("ul", { class: "skill-picker" }, Object.keys(RULES.skills).map((skill) => {
        const given = fixed.includes(skill);
        const checked = given || draft.skills.includes(skill);
        const listed = job.skills !== "any" && job.skills.includes(skill);
        const id = "skill-" + skill.replaceAll(" ", "-");
        const box = el("input", { type: "checkbox", id, disabled: given, onchange: toggle("skills", skill) });
        box.checked = checked;
        const expertBox = experts > 0 && checked && el("input", { type: "checkbox", id: "expert-" + id, onchange: toggle("expertise", skill) });
        if (expertBox) expertBox.checked = draft.expertise.includes(skill);
        return el("li", {},
          el("label", {}, box, " " + skill, listed && el("span", { class: "dot", title: draft.class + " skill" }, " •"), given && el("span", { class: "hint" }, " from background")),
          expertBox && el("label", { class: "expert" }, expertBox, " Expertise"));
      })),
    ];
  }

  function addItems(gear) {
    for (const [name, quantity] of gear.items) {
      const existing = draft.inventory.find((item) => item.name === name);
      if (existing) existing.quantity += quantity;
      else draft.inventory.push({ name, quantity, worn: canWear(name) });
    }
    draft.gold += gear.gold;
    drawBuilder();
  }

  // New armor is put on right away, unless something of that kind is already worn.
  const isShield = (name) => findArmor(name)?.type === "shield";
  const canWear = (name) => Boolean(findArmor(name)) &&
    !belongings(draft).some((item) => item.worn && armorOf(item) && (armorOf(item).type === "shield") === isShield(name));

  // Everything that can be put on or held: weapons, armor, some kinds of magic items,
  // and clothes and jewellery by their name.
  const WEARABLE = /\b(amulet|belt|boots|bracelet|bracers|brooch|cap|cape|circlet|cloak|clothes|costume|crown|eyes of|gauntlets|girdle|gloves|goggles|hat|headband|helm|helmet|mantle|mask|medallion|necklace|periapt|ring|robe|robes|slippers|vestments|wraps)\b/i;
  const HANDHELD = ["Rod", "Staff", "Wand", "Weapon"];
  const isWeapon = (name) => Boolean(findWeapon(name));
  const isHeld = (name) => isWeapon(name) || (HANDHELD.includes(findMagicItem(name)?.type) && !/ammunition/i.test(name));
  const canEquip = (name) => isHeld(name) || Boolean(findArmor(name)) || ["Armor", "Ring"].includes(findMagicItem(name)?.type) || WEARABLE.test(name);

  function inventory() {
    const gearButtons = [[draft.class, RULES.classes[draft.class]], [draft.background, RULES.backgrounds[draft.background]]]
      .filter(([, source]) => source)
      .flatMap(([name, source]) => (source.gear || []).map((gear, index) => {
        const list = [...gear.items.map(([item, quantity]) => (quantity > 1 ? quantity + " × " : "") + item), gear.gold + " GP"];
        return button(name + ": " + list.join(", "), () => addItems(gear), { id: "gear-" + name + index, class: "gear" });
      }));

    const rows = draft.inventory.map((item, index) => {
      const name = el("input", { id: "item-" + index, list: "items", maxlength: 80, autocomplete: "off", "aria-label": "Item " + (index + 1) });
      name.value = item.name;
      const wornBox = el("input", { type: "checkbox", id: "worn-" + index, onchange: (event) => {
        setWorn(draft, item, event.target.checked);
        drawBuilder();
      } });
      wornBox.checked = item.worn;
      const wornText = el("span", {});
      const worn = el("label", { class: "worn" }, wornBox, " ", wornText);
      const updateWorn = () => {
        worn.hidden = !canEquip(item.name);
        wornText.textContent = isHeld(item.name) ? "In hand" : "Worn";
      };
      updateWorn();
      name.addEventListener("input", () => {
        item.worn = false;
        item.name = name.value;
        item.worn = canWear(item.name);
        wornBox.checked = item.worn;
        updateWorn();
      });
      const quantity = number("quantity-" + index, item.quantity, 1, 9999, (value) => { item.quantity = value; });
      quantity.setAttribute("aria-label", "Quantity of item " + (index + 1));
      return el("li", {}, quantity, name, worn,
        button("×", () => { draft.inventory.splice(index, 1); drawBuilder(); }, { class: "remove", title: "Remove", "aria-label": "Remove " + (item.name || "item " + (index + 1)) }));
    });

    return [
      gearButtons.length > 0 && el("div", { class: "starting-gear" },
        el("p", {}, "Starting equipment. Click one for your class and one for your background to add it:"), gearButtons),
      el("ul", { class: "items" }, rows),
      el("datalist", { id: "items" }, [...Object.keys(RULES.weapons), ...Object.keys(RULES.armor)].map((name) => el("option", { value: name }))),
      button("Add an item", () => {
        draft.inventory.push({ name: "", quantity: 1, worn: false });
        drawBuilder();
        document.getElementById("item-" + (draft.inventory.length - 1)).focus();
      }, { id: "add-item" }),
      el("p", { class: "hint" }, "Weapons and armor from the 2024 rules are recognised by name, and so is a magic bonus such as “+1 Longsword”."),
      el("div", { class: "fields" }, field("Gold pieces (GP)", number("gold", draft.gold, 0, 9999999, (value) => { draft.gold = value; }))),
    ];
  }

  // A search box that adds spells to the list below it.
  function spellPicker() {
    const search = el("input", { id: "find-spell", list: "spell-names", autocomplete: "off", onkeydown: (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault(); // Enter would save the character
      add();
    } });
    const add = () => {
      if (!search.value.trim()) return;
      draft.spells = [draft.spells.trimEnd(), search.value.trim()].filter(Boolean).join("\n");
      drawBuilder();
      document.getElementById("find-spell").focus({ preventScroll: true });
    };
    return el("div", { class: "fields" },
      el("div", { class: "field wide" },
        el("label", { for: "find-spell" }, "Find a spell"),
        el("div", { class: "find" }, search, button("Add", add, { id: "add-spell" })),
        el("datalist", { id: "spell-names" }, suggestions(draft).map((name) => el("option", { value: name }))),
        el("p", { class: "hint" }, RULES.classes[draft.class]?.spells
          ? "Suggests " + draft.class + " spells you can cast at this level. You can also type any other."
          : "Suggests every spell in the library.")),
      el("div", { class: "field wide" },
        el("label", { for: "spells" }, "Spells you know or have prepared"),
        input("spells", { rows: 6 }),
        el("p", { class: "hint" }, "One per line. Spells that always come with your class, subclass or species are added for you.")));
  }

  function save(event) {
    event.preventDefault();
    const problem = document.getElementById("problem");
    const complain = (text, id) => {
      problem.textContent = text;
      if (id) document.getElementById(id).focus();
    };
    draft.name = draft.name.trim();
    if (!draft.name) return complain("Give your character a name first.", "name");
    if (!draft.class) return complain("Choose a class first.", "class");
    if (!draft.species && !draft.customSpecies.trim()) {
      return complain("Choose a species first.", isOther.species ? "customSpecies" : "species");
    }
    for (const key of ["hitPoints", "armorClass"]) {
      const value = Number(draft[key]);
      draft[key] = value >= 1 ? String(Math.min(999, Math.round(value))) : "";
    }
    draft.inventory = draft.inventory.filter((item) => item.name.trim());
    const subclass = SUBCLASS.chosen(draft);
    if (subclass) {
      const wrong = subclassForm.findProblem(subclass);
      if (wrong) return complain(...wrong);
      draft.subclass = subclass.name;
    }

    const characters = load();
    const id = draft.id || Date.now().toString(36);
    const position = characters.findIndex((entry) => entry.id === id);
    // Notes, Hit Points, uses, choices, customizations and the backstory are edited on the sheet, so keep the newest
    // ones. Putting on armor here may have taken off a homemade one, so keep that.
    const newest = characters[position] || draft;
    const custom = newest.custom.map((entry) => ({ ...entry, worn: draft.custom.find((other) => other.id === entry.id)?.worn ?? entry.worn }));
    const saved = { ...draft, id, notes: newest.notes, health: newest.health, used: newest.used, picks: newest.picks, backstory: newest.backstory, custom };
    if (position >= 0) characters[position] = saved;
    else characters.push(saved);
    if (!store(characters)) return complain("Your browser didn't allow saving. Private windows and blocked cookies can cause this.");
    draft = null;
    location.hash = "sheet-" + id;
  }

  // ---------- Character sheet ----------

  const TABS = {
    main: ["Main", mainTab],
    traits: ["Traits", (...args) => traitsTab(...args)],
    abilities: ["Abilities", abilitiesTab],
    skills: ["Skills", skillsTab],
    actions: ["Actions", actionsTab],
    inventory: ["Inventory", inventoryTab],
    spells: ["Spells", spellsTab],
    features: ["Feats & subclass", window.FEATURES_TAB({ el, useButtons, rulesText })],
    notes: ["Notes", notesTab],
    customize: ["Customization", window.CUSTOMIZE_TAB({ el, fill, field, number, button, card, useButtons, attackNumbers, forms })],
  };

  const restPanel = window.REST_PANEL({ el, field, number, button });

  const dash = (text) => text || "–";
  const pairs = (entries) => el("dl", { class: "pairs" }, entries.map(([label, value]) => el("div", {}, el("dt", {}, label), el("dd", {}, value))));
  const traitsTab = window.TRAITS_TAB({ el, pairs, rollTag });

  // The dot in front of a skill or save: filled when proficient, ringed for Expertise.
  function mark(training) {
    return el("span", { class: "mark " + training.toLowerCase().replace(" ", "-"), title: training }, el("span", { class: "hidden" }, training));
  }

  // A row of tabs with a panel for each. "entries" is a list of [key, label, icon or null, content].
  // Returns the bar and the panels, and runs "onshow" with the key of the tab that opens.
  function makeTabs({ prefix, label, className, panelClass, open, onshow }, entries) {
    const keys = entries.map(([key]) => key);
    const tabs = entries.map(([key, text, iconName]) => el("button", {
      type: "button", role: "tab", id: prefix + "tab-" + key, "aria-controls": prefix + "panel-" + key, onclick: () => show(key),
    }, iconName && icon(iconName), el("span", {}, text)));
    const panels = entries.map(([key, , , content]) => el("div", {
      class: panelClass, role: "tabpanel", id: prefix + "panel-" + key, "aria-labelledby": prefix + "tab-" + key, tabindex: 0,
    }, content));

    function show(key) {
      keys.forEach((other, index) => {
        tabs[index].setAttribute("aria-selected", other === key);
        tabs[index].tabIndex = other === key ? 0 : -1;
        panels[index].hidden = other !== key;
      });
      onshow(key);
    }

    // Arrow keys move between the tabs.
    function move(event) {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      const next = (tabs.indexOf(document.activeElement) + step + tabs.length) % tabs.length;
      show(keys[next]);
      tabs[next].focus();
    }

    const bar = el("div", { class: className, role: "tablist", "aria-label": label, onkeydown: move }, tabs);
    show(keys.includes(open) ? open : keys[0]);
    return { bar, panels };
  }

  function drawSheet(character, openTab) {
    let sheet = calculate(character);
    const header = el("div", { class: "page title" });
    const problem = el("p", { class: "error", role: "alert" });

    // Saves a change made on the sheet itself, such as putting on a Shield.
    // It works on the newest saved copy, so nothing else that was saved gets lost.
    function save(update) {
      const characters = load();
      const saved = characters.find((entry) => entry.id === character.id);
      if (saved) update(saved);
      const done = Boolean(saved) && store(characters);
      if (done) Object.assign(character, saved);
      problem.textContent = done ? "" : "Your browser didn't allow saving, so this change is not kept.";
      return done;
    }

    // Saves a change that affects other numbers, then draws the sheet again.
    function change(update) {
      save(update);
      redraw();
    }

    // Saves how many uses or Hit Points are spent. Only the other tabs that show them are drawn again,
    // so that nothing closes in the tab you are looking at.
    function saveUses(update) {
      save(update);
      for (const name of ["traits", "actions", "features"]) fill(panels[names.indexOf(name)], content(name));
    }

    function redraw() {
      sheet = calculate(character);
      const focused = document.activeElement?.id;
      fill(header, sheetHeader(character, sheet, tools), problem);
      names.forEach((name, index) => {
        // Notes keep themselves up to date, and one may be half written.
        if (name !== "notes") fill(panels[index], content(name));
      });
      if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
    }

    const names = Object.keys(TABS);
    const tools = { save, saveUses, change, redraw };
    const content = (name) => TABS[name][1](character, sheet, tools);
    const { bar, panels } = makeTabs({
      prefix: "", label: "Character sheet", className: "plank tabs", panelClass: "page", open: openTab,
      // Remember the tab in the address, so that reloading the page keeps it open.
      onshow: (name) => history.replaceState(null, "", "#sheet-" + character.id + "/" + name),
    }, names.map((name) => [name, TABS[name][0], name, content(name)]));

    fill(app,
      fill(header, sheetHeader(character, sheet, tools), problem),
      el("div", { class: "card" }, bar, panels),
      el("p", { class: "hint" }, "Fighting Styles, magic item effects and most feats aren't added to these numbers. You can add them yourself in the Customization tab."));
  }

  // The name and the key numbers, which stay visible above every tab.
  function sheetHeader(character, sheet, tools) {
    const stat = (label, value, note, shape) => el("div", { class: shape }, el("dt", {}, label),
      el("dd", {}, String(value), note && !shape && el("small", {}, note)),
      note && shape && el("dd", { class: "under" }, note)); // too long to fit inside a shape
    return [
      el("h1", {}, character.name),
      el("p", {}, [
        "Level " + character.level + " " + sheet.species + " " + character.class + (character.level >= 3 && character.subclass.trim() ? " (" + character.subclass.trim() + ")" : ""),
        sheet.background, character.alignment,
      ].filter(Boolean).join(" · ")),
      el("dl", { class: "stats" },
        stat("Armor Class", sheet.armorClass, null, "shield"),
        stat("Hit Point max", sheet.hitPoints, sheet.hitDice + " Hit Dice"),
        stat("Initiative", signed(sheet.initiative), sheet.initiativeRoll, "hexagon"),
        stat("Speed", sheet.speed, ["feet", ...sheet.otherSpeeds.map(({ name, speed }) => name + " " + speed)].join(", ")),
        stat("Proficiency", signed(sheet.proficiency)),
        stat("Passive Perception", sheet.passivePerception)),
      sheet.warnings.map((warning) => el("p", { class: "warning" }, warning)),
      restPanel(character, sheet, tools),
      el("div", { class: "actions" },
        el("a", { class: "button primary", href: "#edit-" + character.id }, "Edit"),
        el("a", { href: "#list" }, "All characters"),
        button("Delete", () => remove(character))),
    ];
  }

  function mainTab(character, sheet) {
    const order = RULES.orders[character.class];
    const feats = CUSTOM.active(character).filter((entry) => entry.kind === "feat");
    return el("div", { class: "columns" },
      el("div", {},
        el("h2", {}, "Proficiencies"),
        pairs([
          ["Armor", sheet.training.armor],
          ["Weapons", sheet.training.weapons],
          ["Tools", sheet.training.tools],
          ["Languages", dash(character.languages.trim())],
          ["Size", dash(sheet.size)],
        ]),
        el("h2", {}, character.class + " features"),
        el("ol", { class: "levels" }, sheet.classFeatures.map((entry) =>
          el("li", {}, el("span", { class: "hint" }, "Level " + entry.level), el("span", {}, [...entry.names, ...entry.homemade].join(", "))))),
        order && character.order && el("p", {}, order.label + ": " + character.order)),
      el("div", {},
        el("h2", {}, sheet.species + " traits"),
        sheet.traits.length
          ? sheet.traits.map((trait) => el("p", {}, el("strong", {}, trait.name + ". "), trait.text))
          : el("p", { class: "hint" }, "No built-in traits for this species. You can write them down in Notes."),
        sheet.feat && [el("h2", {}, sheet.background + " feat"), el("p", {}, el("strong", {}, sheet.feat.name + ". "), sheet.feat.text)],
        feats.length > 0 && [
          el("h2", {}, "Custom feats"),
          feats.map((feat) => el("div", { class: "custom-feat" }, el("strong", {}, feat.name), feat.text && MARKDOWN.render(feat.text))),
        ]));
  }

  function abilitiesTab(character, sheet) {
    return [
      el("ul", { class: "abilities" }, Object.entries(RULES.abilities).map(([ability, name]) => {
        const save = sheet.saves[ability];
        const check = sheet.checks[ability];
        return el("li", {},
          el("h2", {}, name),
          el("p", { class: "big" }, signed(sheet.mods[ability])),
          el("p", { class: "hint" }, "Score " + sheet.scores[ability]),
          (check.roll || check.bonus !== sheet.mods[ability]) &&
            el("p", { class: "hint" }, "Checks " + signed(check.bonus), rollTag(check.roll)),
          el("p", { class: "save" }, mark(save.proficient ? "Proficient" : "Not proficient"), "Save", el("span", { class: "bonus" }, signed(save.bonus))),
          save.roll && el("p", {}, rollTag(save.roll, " on saves")));
      })),
      el("p", { class: "hint" }, "An orange dot means you are proficient in that saving throw."),
    ];
  }

  // A small note next to something you roll with Advantage or Disadvantage.
  function rollTag(roll, on = "") {
    return roll && el("small", { class: "roll " + roll.toLowerCase() }, " " + roll + on);
  }

  function skillsTab(character, sheet) {
    const half = Math.ceil(sheet.skills.length / 2);
    const table = (skills) => el("table", { class: "skills" },
      el("thead", {}, el("tr", {}, ["Prof", "Mod", "Skill", "Bonus"].map((text) => el("th", { scope: "col" }, text)))),
      el("tbody", {}, skills.map((skill) => el("tr", {},
        el("td", {}, mark(skill.expert ? "Expertise" : skill.proficient ? "Proficient" : "Not proficient")),
        el("td", {}, RULES.abilities[skill.ability].slice(0, 3)),
        el("th", { scope: "row" }, skill.name, skill.expert && el("small", {}, " Expertise"), rollTag(skill.roll)),
        el("td", {}, el("span", { class: "bonus" }, signed(skill.bonus)))))));
    return el("div", { class: "columns" }, table(sheet.skills.slice(0, half)), table(sheet.skills.slice(half)));
  }

  // ---------- Actions tab ----------

  const ACTION_TABS = { action: "Actions", bonus: "Bonus actions", reaction: "Reactions", other: "Other" };
  let openActions = "action"; // the subtab that was open last

  function actionsTab(character, sheet, { change }) {
    const actions = actionsFor(character, sheet);
    const { bar, panels } = makeTabs({
      prefix: "actions-", label: "Kinds of actions", className: "subtabs", open: openActions,
      onshow: (type) => { openActions = type; },
    }, Object.entries(ACTION_TABS).map(([type, label]) => [type, label, null, [
      type === "action" && [
        attackTable(sheet.attacks),
        !character.inventory.some((item) => item.worn && isWeapon(item.name)) &&
          !CUSTOM.active(character).some((entry) => entry.kind === "weapon") &&
          el("p", { class: "hint" }, "No weapon in hand. Say yes to one in the Inventory tab and it shows up here."),
      ],
      actionList(actions.filter((action) => action.type === type), character, change),
    ]]));
    return [bar, panels];
  }

  // The weapons in hand: range, what to roll, and damage with an icon for its type.
  function attackTable(attacks) {
    return el("table", { class: "attacks" },
      el("thead", {}, el("tr", {}, ["Attack", "Range", "Hit / DC", "Damage"].map((text) => el("th", { scope: "col" }, text)))),
      el("tbody", {}, attacks.map((attack) => {
        const notes = [attack.properties, attack.mastery && "Mastery: " + attack.mastery, !attack.proficient && "Not proficient"];
        return el("tr", {},
          el("th", { scope: "row" }, attack.name, el("small", {}, notes.filter(Boolean).join(". "))),
          el("td", {}, attack.range),
          el("td", {}, el("span", { class: "bonus" }, attack.hit), attack.dc && el("span", { class: "bonus dc" }, attack.dc), rollTag(attack.roll)),
          el("td", {}, el("div", { class: "damage" },
            ICONS[attack.kind] && icon(attack.kind),
            el("span", {}, el("strong", {}, attack.damage), " " + attack.kind,
              attack.extra && " plus " + attack.extra,
              attack.twoHands && el("small", {}, attack.twoHands + " with two hands")))));
      })));
  }

  // The same numbers in one line, for a weapon outside the table.
  function attackNumbers(attack) {
    return el("p", { class: "attack-numbers" },
      el("span", { class: "bonus" }, attack.hit), " to hit",
      attack.dc && [", ", el("span", { class: "bonus" }, attack.dc), " save"],
      ", ", el("strong", {}, attack.damage), " " + attack.kind,
      attack.extra && " plus " + attack.extra,
      attack.twoHands && " (" + attack.twoHands + " with two hands)",
      rollTag(attack.roll));
  }

  function actionList(actions, character, change) {
    if (!actions.length) return el("p", { class: "hint" }, "Nothing here at this level.");
    const shown = new Set(); // pools that already have their buttons in this list

    // What an ability of a homemade subclass costs, with a button to pay for it.
    const cost = ({ id, name, uses, cost }) => {
      if (!cost?.amount) return null;
      const price = cost.amount + " × " + cost.name;
      if (!cost.known) return el("p", { class: "hint" }, "Costs " + price + ". Your character doesn't have any of those yet, so keep count of them yourself.");
      const left = uses.count - spentOf(character, uses);
      return el("div", { class: "cost" }, button("Spend " + price, () => change((saved) => setSpent(saved, uses, spentOf(saved, uses) + cost.amount)),
        { id: "spend-" + id, disabled: left < cost.amount, "aria-label": "Spend " + price + " on " + name }), el("span", { class: "hint" }, left + " left"));
    };
    const uses = (action) => {
      if (!action.uses) return null;
      const { pool, key } = action.uses;
      if (shown.has(key)) return el("p", { class: "hint" }, "Spends " + pool + ", see above.");
      shown.add(key);
      return usageButtons(action, character, change);
    };
    return el("ul", { class: "rows grid" }, actions.map((action) => el("li", {},
      el("h2", {}, action.name, action.badge && el("span", { class: "bonus" }, action.badge)),
      uses(action),
      cost(action),
      action.markdown ? MARKDOWN.render(action.text) : el("p", {}, action.text))));
  }

  // One round button per use. Second Wind and Tactical Mind share a pool, so they
  // show the same buttons in their own subtabs.
  function usageButtons({ name, uses }, character, change) {
    const { pool, count, back } = uses;
    return el("div", { class: "uses" },
      useButtons("use-" + name.replaceAll(" ", "-"), pool, count, spentOf(character, uses), (nowUsed) => change((saved) => setSpent(saved, uses, nowUsed))),
      el("p", { class: "hint" }, (pool === name ? "" : pool + ". ") + back));
  }

  // The row of round buttons itself. "onuse" gets how many are used after a click.
  // Large pools, such as 40 points, get a box for what is left instead.
  function useButtons(id, pool, count, used, onuse) {
    if (count > 20) {
      const left = { value: count - used };
      const box = number(id + "-left", left.value, 0, count, (value) => { left.value = value; });
      box.addEventListener("change", () => onuse(count - left.value));
      return el("div", { class: "pool-left" }, el("label", { for: box.id }, pool + " left"), box, "of " + count);
    }
    return el("div", { role: "group", "aria-label": pool + ", " + (count - used) + " of " + count + " left" },
      Array.from({ length: count }, (_, index) => {
        const node = BUTTONS.usage(pool + ", use " + (index + 1) + " of " + count, index < used, (nowFilled) =>
          onuse(Math.max(0, Math.min(count, used + (nowFilled ? 1 : -1)))));
        node.id = id + "-" + index;
        return node;
      }));
  }

  // ---------- Inventory tab ----------

  const COINS = { pp: "Platinum (PP)", gp: "Gold (GP)", ep: "Electrum (EP)", sp: "Silver (SP)", cp: "Copper (CP)" };

  function inventoryTab(character, sheet, tools) {
    const groups = { "Weapons": [], "Armor": [], "Other things to wear or hold": [], "Everything else": [] };
    character.inventory.forEach((item, index) => {
      const group = isWeapon(item.name) ? "Weapons"
        : findArmor(item.name) ? "Armor"
          : canEquip(item.name) ? "Other things to wear or hold" : "Everything else";
      groups[group].push(itemRow(item, index, tools));
    });
    for (const entry of character.custom) {
      const group = { weapon: "Weapons", armor: "Armor", item: "Other things to wear or hold" }[entry.kind];
      if (group) groups[group].push(customRow(entry, sheet, tools));
    }
    return [
      purse(character, tools),
      Object.entries(groups).filter(([, rows]) => rows.length).map(([title, rows]) => [
        el("h2", { class: "group" }, title),
        el("ul", { class: "belongings" }, rows),
      ]),
      Object.values(groups).some((rows) => rows.length)
        ? el("p", { class: "hint" }, "A filled button means you have it on or in your hand. Those weapons are in the Actions tab, and that armor counts for your Armor Class.")
        : el("p", { class: "hint" }, "No items yet. Use Edit to add some."),
    ];
  }

  // The total, and a box for each kind of coin. Changes are saved right away.
  function purse(character, { save }) {
    const total = el("strong", {});
    const update = () => { total.textContent = totalGold(character).toLocaleString("en") + " GP"; };
    update();
    return [
      el("p", { class: "total-money" }, total, " in total"),
      el("div", { class: "purse" }, Object.entries(COINS).map(([coin, label]) => {
        const amount = coin === "gp" ? character.gold : character.coins[coin];
        return field(label, number("coins-" + coin, amount, 0, 9999999, (value) => {
          save((saved) => {
            if (coin === "gp") saved.gold = value;
            else saved.coins[coin] = value;
          });
          update();
        }));
      })),
    ];
  }

  function itemRow(item, index, { change }) {
    const equip = canEquip(item.name) && BUTTONS.yesNo((isHeld(item.name) ? "Hold " : "Wear ") + item.name, item.worn, (yes) =>
      change((saved) => {
        const same = saved.inventory[index];
        if (same?.name === item.name) setWorn(saved, same, yes);
      }));
    if (equip) equip.id = "equip-" + index;
    const { facts, text } = describeItem(item.name);
    return el("li", {},
      equip,
      el("div", {},
        el("span", {}, item.name, item.quantity > 1 && el("span", { class: "hint" }, " × " + item.quantity)),
        el("p", { class: "hint" }, facts.filter(Boolean).join(" · ")),
        text && el("details", {}, el("summary", {}, "What it does"), rulesText(text))));
  }

  // Something homemade. It can be put on here, and changed in the Customization tab.
  function customRow(entry, sheet, { change }) {
    const equip = BUTTONS.yesNo((entry.kind === "armor" ? "Wear " : "Hold ") + entry.name, entry.worn, (yes) =>
      change((saved) => {
        const same = saved.custom.find((other) => other.id === entry.id);
        if (same) setWorn(saved, same, yes);
      }));
    equip.id = "equip-" + entry.id;
    return el("li", {},
      equip,
      el("div", {},
        el("span", {}, entry.name, el("span", { class: "hint" }, " (custom)")),
        entry.kind === "weapon" && attackNumbers(sheet.attackWith(entry)),
        el("p", { class: "hint" }, [...CUSTOM.facts(entry), ...entry.effects.map(CUSTOM.describe)].join(" · ")),
        entry.text && el("details", {}, el("summary", {}, "What it does"), MARKDOWN.render(entry.text))));
  }

  // What the rules library knows about an item: short facts, and its text if it has one.
  function describeItem(name) {
    const plain = withoutBrackets(name.trim()).toLowerCase();
    const find = (list) => Object.entries(list).find(([entry]) => entry.toLowerCase() === plain)?.[1];
    const price = (item) => [item.cost, item.weight ? item.weight + " lb" : ""];

    const magic = findMagicItem(name);
    const weapon = findWeapon(name);
    const armor = findArmor(name);
    const facts = [];
    if (weapon) facts.push(weapon.damage + " " + weapon.kind, weapon.properties);
    if (armor?.type === "shield") facts.push("+" + (armor.ac + armor.bonus) + " Armor Class");
    else if (armor) facts.push(armor.type[0].toUpperCase() + armor.type.slice(1) + " armor", "Armor Class " + (armor.ac + armor.bonus));

    if (magic) {
      facts.push(magic.type, magic.rarity.join(" or "), magic.attunement && "Attunement" + (magic.attunement === "yes" ? "" : " " + magic.attunement));
      // Many magic weapons and armors come in several kinds, so the numbers depend on which one it is.
      if (magic.type === "Weapon" && !weapon) facts.push("Add its kind to the name, such as “(Longsword)”, to see it in Actions");
      if (magic.type === "Armor" && !armor) facts.push("Add its kind to the name, such as “(Plate Armor)”, to count its Armor Class");
      return { facts, text: magic.text };
    }
    // The price of a "+1 Longsword" isn't that of a plain one.
    if (weapon || armor) return { facts: find(weapon ? RULES.weapons : RULES.armor) ? [...facts, ...price(weapon || armor)] : facts };

    const gear = find(RULES.gear);
    if (gear) return { facts: price(gear), text: gear.text };
    const tool = find(RULES.tools);
    if (tool) return { facts: [RULES.abilities[tool.ability], ...price(tool)], text: [tool.use + ".", tool.craft && "You can craft: " + tool.craft + "."].filter(Boolean) };
    const ammunition = find(RULES.ammunition);
    if (ammunition) return { facts: [ammunition.amount + " for " + ammunition.cost] };
    const tack = find(RULES.tack);
    return { facts: tack ? price(tack) : [] };
  }

  // Shows the paragraphs of a rules text. Lines such as "| a | b |" become a table.
  function rulesText(paragraphs) {
    const parts = [];
    for (const line of paragraphs) {
      if (!line.startsWith("|")) {
        parts.push(el("p", {}, line));
        continue;
      }
      const isFirst = parts.at(-1)?.tagName !== "TABLE";
      if (isFirst) parts.push(el("table", {}));
      const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
      parts.at(-1).append(el("tr", {}, cells.map((cell) => el(isFirst ? "th" : "td", {}, cell))));
    }
    return parts;
  }

  // ---------- Spells tab ----------

  const levelName = (level) => (level === 0 ? "Cantrips" : level === "other" ? "Not in the library" : "Level " + level);
  let openLevels = []; // the spell levels chosen in the menu, none means all

  function spellsTab(character, sheet, { saveUses }) {
    const spells = spellsFor(character, sheet);
    const slots = sheet.spellSlots;
    if (!slots.length && !spells.length) {
      return el("p", {}, "The " + character.class + " class doesn't cast spells by itself. If you have some from a feat or subclass, use Edit to add them.");
    }
    return [
      castingNumbers(character, sheet),
      slots.length > 0 && [el("h2", { class: "group" }, "Spell slots"), spellSlots(character, sheet, saveUses)],
      spells.length
        ? spellLevels(spells)
        : el("p", { class: "hint" }, "No spells written down yet. Use Edit to add them."),
    ];
  }

  // The three numbers at the top, and how many spells the class can have.
  function castingNumbers(character, sheet) {
    const casting = castingFor(sheet);
    const stat = (label, value, note) => el("div", {}, el("dt", {}, label), el("dd", {}, value, note && el("small", {}, note)));
    const { cantrips, prepared } = sheet.spellcasting || {};
    return [
      el("dl", { class: "stats casting" },
        stat(RULES.abilities[casting.ability].slice(0, 3) + " modifier", signed(casting.modifier)),
        stat("Spell attack", signed(casting.attack), casting.roll),
        stat("Spell save DC", String(casting.dc))),
      el("p", { class: "hint" }, sheet.spellcasting
        ? "At this level you " + (cantrips ? "know " + cantrips + " cantrips and " : "") + "can prepare " + prepared + " spells. Those marked “always ready” don't count."
        : "The " + character.class + " class doesn't cast spells by itself, so these numbers use the best of your Intelligence, Wisdom and Charisma."),
    ];
  }

  // A row of usage buttons for each level of spell slots.
  function spellSlots(character, sheet, save) {
    const slots = sheet.spellSlots;
    const rows = slots.map(({ level, count, pact }) => {
      // A Warlock's slots all move up a level together, so they share one name.
      const pool = pact ? "Pact Magic slots" : "Level " + level + " spell slots";
      const row = el("li", {});
      const draw = () => {
        const used = Math.min(count, character.used[pool] || 0);
        fill(row, el("span", {}, (pact ? "Pact, level " : "Level ") + level), useButtons((pact ? "pact-" : "slot-") + level, pool, count, used, (nowUsed) => {
          const focused = document.activeElement?.id;
          save((saved) => { saved.used[pool] = nowUsed; });
          draw();
          document.getElementById(focused)?.focus({ preventScroll: true });
        }));
      };
      draw();
      return row;
    });
    return [
      el("ul", { class: "slots" }, rows),
      el("p", { class: "hint" }, "A filled button is a slot you have used. " + [
        slots.some((slot) => slot.pact) && "Pact Magic slots come back after a Short or Long Rest.",
        slots.some((slot) => !slot.pact) && "Spell slots come back after a Long Rest.",
      ].filter(Boolean).join(" ")),
    ];
  }

  // The menu for choosing levels, and a table of spells for each level.
  function spellLevels(spells) {
    const levels = [...new Set(spells.map((spell) => spell.level))];
    const sections = levels.map((level) => el("section", {},
      el("h2", { class: "group" }, levelName(level)),
      spellTable(spells.filter((spell) => spell.level === level))));

    function show(chosen) {
      openLevels = chosen.filter((level) => levels.includes(level));
      sections.forEach((section, index) => {
        section.hidden = openLevels.length > 0 && !openLevels.includes(levels[index]);
      });
    }
    show(openLevels);
    return [
      el("h2", { class: "group" }, "Spells"),
      levels.length > 1 && [
        BUTTONS.multiSelect("Spell levels to show", levels.map((level) => [level, levelName(level)]), openLevels, show),
        el("p", { class: "hint" }, "Choose one or more levels. With none chosen, you see all of them."),
      ],
      sections,
      el("p", { class: "hint" }, "Effects are for the lowest slot that can cast the spell. Extras from class features, such as Potent Spellcasting, aren't added."),
    ];
  }

  function spellTable(spells) {
    return el("table", { class: "attacks spells" },
      el("thead", {}, el("tr", {}, ["Spell", "Time", "Range", "Components", "Hit / DC", "Effect"].map((text) => el("th", { scope: "col" }, text)))),
      el("tbody", {}, spells.map((spell) => (spell.level === "other"
        ? el("tr", {}, el("th", { scope: "row" }, spell.name), el("td", { colspan: 5 }, el("span", { class: "hint" }, "Check the spelling, or look it up in your book.")))
        : spellRow(spell)))));
  }

  function spellRow(spell) {
    const length = spell.duration.replace(/^Concentration,? /, "");
    const notes = [
      spell.concentration ? "Concentration, " + length[0].toLowerCase() + length.slice(1) : length,
      spell.ritual && "Ritual",
      spell.source && "Always ready (" + spell.source + ")",
    ];
    const material = spell.material && "Material: " + spell.material + ".";
    const trigger = spell.trigger && "When to cast it: " + spell.trigger + ".";
    return el("tr", {},
      el("th", { scope: "row" }, spell.name,
        el("small", {}, notes.filter(Boolean).join(". ")),
        spell.text && el("details", {}, el("summary", {}, "Full text"), rulesText([trigger, material, ...spell.text].filter(Boolean)))),
      el("td", {}, spell.time),
      el("td", {}, spell.range),
      el("td", {}, spell.components),
      el("td", {}, spell.rolls?.length ? spell.rolls.map((roll) => el("span", { class: "bonus" }, roll)) : spell.effect ? "–" : "?"),
      el("td", {}, spell.effect
        ? el("div", { class: "damage" }, spell.kind && icon(spell.kind), el("span", {}, spell.effect))
        : el("span", { class: "hint" }, "Not in the free rules, see your book")));
  }

  // ---------- Notes tab ----------

  // Notes are written straight on the sheet and saved right away.
  function notesTab(character) {
    const box = el("div", { class: "notes" });
    let notes = character.notes;

    // Works on the newest saved copy, so nothing else that was saved gets lost.
    function change(update) {
      const characters = load();
      const saved = characters.find((entry) => entry.id === character.id);
      if (!saved) return false;
      saved.notes = update(saved.notes);
      if (!store(characters)) return false;
      notes = saved.notes;
      return true;
    }

    function form(note) {
      const title = el("input", { id: "note-title", maxlength: 100, autocomplete: "off" });
      const text = el("textarea", { id: "note-text", rows: 6 });
      const problem = el("p", { class: "error", role: "alert" });
      title.value = note?.title || "";
      text.value = note?.text || "";
      const submit = (event) => {
        event.preventDefault();
        const written = { id: note?.id || Date.now().toString(36), title: title.value.trim(), text: text.value.trim() };
        if (!written.title && !written.text) {
          problem.textContent = "Write something first.";
          text.focus();
          return;
        }
        const saved = change((list) => (list.some((entry) => entry.id === written.id)
          ? list.map((entry) => (entry.id === written.id ? written : entry))
          : [written, ...list]));
        if (saved) draw();
        else problem.textContent = "Your browser didn't allow saving. Copy your note somewhere safe before you leave this page.";
      };
      return el("form", { class: "note", novalidate: true, onsubmit: submit },
        field("Title", title), field("Note", text), problem,
        el("div", { class: "actions" },
          el("button", { type: "submit", class: "primary" }, "Save note"),
          button("Cancel", () => draw())));
    }

    function removeNote(note) {
      if (!confirm("Delete this note? This can't be undone.")) return;
      if (change((list) => list.filter((entry) => entry.id !== note.id))) draw();
    }

    // "open" is the note being edited, or "new" for an empty form.
    function draw(open) {
      box.replaceChildren(
        ...(open === "new" ? [form()] : open ? [] : [button("Add a note", () => draw("new"), { class: "primary" })]),
        ...notes.map((note) => (note === open ? form(note) : el("article", { class: "note" },
          note.title && el("h2", {}, note.title),
          note.text && el("p", { class: "text" }, note.text),
          !open && el("div", { class: "actions" },
            button("Edit", () => draw(note), { "aria-label": "Edit " + (note.title || "note") }),
            button("Delete", () => removeNote(note), { "aria-label": "Delete " + (note.title || "note") }))))),
        ...(notes.length || open ? [] : [el("p", { class: "hint" }, "No notes yet. Use them for your backstory, quests, people you met or anything else.")]));
      if (open) box.querySelector(open === "new" ? "#note-title" : "#note-text").focus();
      else if (box.isConnected) box.querySelector("button").focus({ preventScroll: true });
    }
    draw();
    return box;
  }

  function remove(character) {
    if (!confirm("Delete " + character.name + "? This can't be undone.")) return;
    store(load().filter((entry) => entry.id !== character.id));
    location.hash = "list";
  }

  // ---------- List of characters ----------

  function drawList(characters) {
    app.replaceChildren(
      el("div", { class: "page title" },
        el("h1", {}, "Your characters"),
        characters.length
          ? el("ul", { class: "rows" }, characters.map((character) =>
            el("li", {},
              el("h2", {}, el("a", { href: "#sheet-" + character.id }, character.name)),
              el("p", {}, "Level " + character.level + " " + (character.species || character.customSpecies.trim()) + " " + character.class))))
          : el("p", {}, "None saved in this browser yet."),
        el("div", { class: "actions" }, el("a", { class: "button primary", href: "#new" }, "New character"))));
  }

  // ---------- Which screen to show ----------

  function route() {
    const characters = load();
    const [, screen, id, tab] = location.hash.match(/^#(\w+)-?([^/]*)\/?(.*)$/) || [];
    const character = characters.find((entry) => entry.id === id);
    document.title = (character ? character.name : "D&D characters") + " – " + window.SITE.name;
    if (screen === "sheet" && character) drawSheet(character, tab);
    else if (screen === "edit" && character) openBuilder(character);
    else if (screen === "new" || (!characters.length && screen !== "list")) openBuilder(blank());
    else drawList(characters);
  }

  window.addEventListener("hashchange", () => {
    route();
    window.scrollTo(0, 0);
  });
  route();
})();
