// The three screens: the list of saved characters, the builder and the sheet.
// The address decides which one is shown: #list, #new, #edit-<id> or #sheet-<id>.
// On the sheet it also holds the open tab, for example #sheet-<id>/skills.
(function () {
  const RULES = window.RULES;
  const { blank, calculate, score, bonusFor, backgroundBonuses, expertiseCount, findArmor, signed, modifier } = window.CHARACTER;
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
      return saved.map((entry) => ({ ...blank(), ...entry, notes: readNotes(entry.notes) }))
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
    node.append(...children.flat(Infinity).filter((child) => child != null && child !== false));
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

  const isOther = { species: false, background: false }; // "Other" picked, name may still be empty

  function openBuilder(character) {
    draft = structuredClone(character);
    isOther.species = !draft.species && draft.customSpecies !== "";
    isOther.background = !draft.background && draft.customBackground !== "";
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

  function drawBuilder() {
    const focused = document.activeElement?.id;
    const scroll = window.scrollY;
    app.replaceChildren(
      el("form", { novalidate: true, onsubmit: save },
        el("div", { class: "page title" },
          el("h1", {}, draft.id ? "Edit character" : "New character"),
          el("p", {}, "Rules: 2024 Dungeons & Dragons. Fill in the first two categories and add the rest whenever you like. Notes have their own tab once the character is saved.")),
        card("Basics", "main", basics()),
        card("Origin", "origin", origin()),
        card("Ability scores", "abilities", abilityScores()),
        card("Skills", "skills", skillPicker()),
        card("Inventory", "inventory", inventory()),
        card("Spells", "spells", field("Spells you know or have prepared", input("spells", { rows: 4 }), "One per line.")),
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
        draft.subclass = "";
        if (draft.class && untouched) suggestScores();
      })),
      field("Level", select("level", Array.from({ length: 20 }, (_, index) => index + 1))),
      job && draft.level >= 3 && field("Subclass", input("subclass", { list: "subclasses", maxlength: 60 }),
        "Pick one from the list, or type any other."),
      job && el("datalist", { id: "subclasses" }, Object.keys(job.subclasses).map((name) => el("option", { value: name }))),
      order && field(order.label, select("order", Object.keys(order.options), "Choose")),
      field("Alignment", select("alignment", RULES.alignments, "Choose")),
      override("hitPoints", "Hit Point maximum"),
      override("armorClass", "Armor Class"));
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
    !draft.inventory.some((item) => item.worn && findArmor(item.name) && isShield(item.name) === isShield(name));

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
        // Only one suit of armor and one Shield at a time.
        if (event.target.checked) draft.inventory.forEach((other) => { if (isShield(other.name) === isShield(item.name)) other.worn = false; });
        item.worn = event.target.checked;
        drawBuilder();
      } });
      wornBox.checked = item.worn;
      const worn = el("label", { class: "worn" }, wornBox, " Worn");
      worn.hidden = !findArmor(item.name);
      name.addEventListener("input", () => {
        item.worn = false;
        item.name = name.value;
        item.worn = canWear(item.name);
        wornBox.checked = item.worn;
        worn.hidden = !findArmor(item.name);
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

    const characters = load();
    const id = draft.id || Date.now().toString(36);
    const position = characters.findIndex((entry) => entry.id === id);
    // Notes are edited on the sheet, so keep the newest ones.
    const saved = { ...draft, id, notes: characters[position]?.notes || [] };
    if (position >= 0) characters[position] = saved;
    else characters.push(saved);
    if (!store(characters)) return complain("Your browser didn't allow saving. Private windows and blocked cookies can cause this.");
    draft = null;
    location.hash = "sheet-" + id;
  }

  // ---------- Character sheet ----------

  const TABS = {
    main: ["Main", mainTab],
    abilities: ["Abilities", abilitiesTab],
    skills: ["Skills", skillsTab],
    actions: ["Actions", actionsTab],
    inventory: ["Inventory", inventoryTab],
    spells: ["Spells", spellsTab],
    notes: ["Notes", notesTab],
  };

  const dash = (text) => text || "–";
  const pairs = (entries) => el("dl", { class: "pairs" }, entries.map(([label, value]) => el("div", {}, el("dt", {}, label), el("dd", {}, value))));
  // The dot in front of a skill or save: filled when proficient, ringed for Expertise.
  function mark(training) {
    return el("span", { class: "mark " + training.toLowerCase().replace(" ", "-"), title: training }, el("span", { class: "hidden" }, training));
  }

  function drawSheet(character, openTab) {
    const sheet = calculate(character);
    const stat = (label, value, note, shape) => el("div", { class: shape }, el("dt", {}, label), el("dd", {}, String(value), note && el("small", {}, note)));

    const names = Object.keys(TABS);
    const tabs = names.map((name) => el("button", {
      type: "button", role: "tab", id: "tab-" + name, "aria-controls": "panel-" + name, onclick: () => show(name),
    }, icon(name), el("span", {}, TABS[name][0])));
    const panels = names.map((name) => el("div", {
      class: "page", role: "tabpanel", id: "panel-" + name, "aria-labelledby": "tab-" + name, tabindex: 0,
    }, TABS[name][1](character, sheet)));

    function show(name) {
      names.forEach((other, index) => {
        tabs[index].setAttribute("aria-selected", other === name);
        tabs[index].tabIndex = other === name ? 0 : -1;
        panels[index].hidden = other !== name;
      });
      // Remember the tab in the address, so that reloading the page keeps it open.
      history.replaceState(null, "", "#sheet-" + character.id + "/" + name);
    }

    // Arrow keys move between the tabs.
    function move(event) {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      const next = (tabs.indexOf(document.activeElement) + step + tabs.length) % tabs.length;
      show(names[next]);
      tabs[next].focus();
    }

    app.replaceChildren(
      el("div", { class: "page title" },
        el("h1", {}, character.name),
        el("p", {}, [
          "Level " + character.level + " " + sheet.species + " " + character.class + (character.level >= 3 && character.subclass.trim() ? " (" + character.subclass.trim() + ")" : ""),
          sheet.background, character.alignment,
        ].filter(Boolean).join(" · ")),
        el("dl", { class: "stats" },
          stat("Armor Class", sheet.armorClass, null, "shield"),
          stat("Hit Points", sheet.hitPoints, sheet.hitDice + " Hit Dice"),
          stat("Initiative", signed(sheet.initiative), null, "hexagon"),
          stat("Speed", sheet.speed, "feet"),
          stat("Proficiency", signed(sheet.proficiency)),
          stat("Passive Perception", sheet.passivePerception)),
        sheet.warnings.map((warning) => el("p", { class: "warning" }, warning)),
        el("div", { class: "actions" },
          el("a", { class: "button primary", href: "#edit-" + character.id }, "Edit"),
          el("a", { href: "#list" }, "All characters"),
          button("Delete", () => remove(character)))),
      el("div", { class: "card" },
        el("div", { class: "plank tabs", role: "tablist", "aria-label": "Character sheet", onkeydown: move }, tabs),
        panels),
      el("p", { class: "hint" }, "Fighting Styles, magic item effects and most feats aren't added to these numbers. For Hit Points and Armor Class, you can type your own value in the builder."));
    show(TABS[openTab] ? openTab : "main");
  }

  function mainTab(character, sheet) {
    const order = RULES.orders[character.class];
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
          el("li", {}, el("span", { class: "hint" }, "Level " + entry.level), el("span", {}, entry.names.join(", "))))),
        order && character.order && el("p", {}, order.label + ": " + character.order)),
      el("div", {},
        el("h2", {}, sheet.species + " traits"),
        sheet.traits.length
          ? sheet.traits.map((trait) => el("p", {}, el("strong", {}, trait.name + ". "), trait.text))
          : el("p", { class: "hint" }, "No built-in traits for this species. You can write them down in Notes."),
        sheet.feat && [el("h2", {}, sheet.background + " feat"), el("p", {}, el("strong", {}, sheet.feat.name + ". "), sheet.feat.text)]));
  }

  function abilitiesTab(character, sheet) {
    return [
      el("ul", { class: "abilities" }, Object.entries(RULES.abilities).map(([ability, name]) => {
        const save = sheet.saves[ability];
        return el("li", {},
          el("h2", {}, name),
          el("p", { class: "big" }, signed(sheet.mods[ability])),
          el("p", { class: "hint" }, "Score " + sheet.scores[ability]),
          el("p", { class: "save" }, mark(save.proficient ? "Proficient" : "Not proficient"), "Save", el("span", { class: "bonus" }, signed(save.bonus))));
      })),
      el("p", { class: "hint" }, "An orange dot means you are proficient in that saving throw."),
    ];
  }

  function skillsTab(character, sheet) {
    const half = Math.ceil(sheet.skills.length / 2);
    const table = (skills) => el("table", { class: "skills" },
      el("thead", {}, el("tr", {}, ["Prof", "Mod", "Skill", "Bonus"].map((text) => el("th", { scope: "col" }, text)))),
      el("tbody", {}, skills.map((skill) => el("tr", {},
        el("td", {}, mark(skill.expert ? "Expertise" : skill.proficient ? "Proficient" : "Not proficient")),
        el("td", {}, RULES.abilities[skill.ability].slice(0, 3)),
        el("th", { scope: "row" }, skill.name, skill.expert && el("small", {}, " Expertise")),
        el("td", {}, el("span", { class: "bonus" }, signed(skill.bonus)))))));
    return el("div", { class: "columns" }, table(sheet.skills.slice(0, half)), table(sheet.skills.slice(half)));
  }

  function actionsTab(character, sheet) {
    return el("ul", { class: "rows grid" }, sheet.attacks.map((attack) =>
      el("li", {},
        el("h2", {}, attack.name),
        el("p", {}, el("strong", {}, signed(attack.bonus)), " to hit, ", el("strong", {}, attack.damage)),
        (attack.properties || attack.mastery) && el("p", { class: "hint" }, [attack.properties, attack.mastery && "Mastery: " + attack.mastery].filter(Boolean).join(". ")),
        !attack.proficient && el("p", { class: "hint" }, "Not proficient."))));
  }

  function inventoryTab(character) {
    return [
      el("p", {}, el("strong", {}, character.gold.toLocaleString("en") + " GP")),
      character.inventory.length
        ? el("ul", { class: "plain" }, character.inventory.map((item) =>
          el("li", {}, (item.quantity > 1 ? item.quantity + " × " : "") + item.name, item.worn && el("span", { class: "hint" }, " (worn)"))))
        : el("p", { class: "hint" }, "Nothing here yet. Use Edit to add items."),
    ];
  }

  function spellsTab(character, sheet) {
    const casting = sheet.spellcasting;
    const spells = character.spells.split("\n").map((line) => line.trim()).filter(Boolean);
    return [
      casting
        ? pairs([
          ["Ability", RULES.abilities[casting.ability]],
          ["Save DC", String(casting.dc)],
          ["Attack", signed(casting.attack)],
          ...(casting.cantrips ? [["Cantrips", String(casting.cantrips)]] : []),
          ["Prepared spells", String(casting.prepared)],
          ["Spell slots", casting.slots.map((slot) => "Level " + slot.level + ": " + slot.count).join(", ")],
        ])
        : el("p", {}, "The " + character.class + " class doesn't cast spells by itself. Spells from a species, feat or subclass can still go here."),
      spells.length
        ? el("ul", { class: "plain" }, spells.map((spell) => el("li", {}, spell)))
        : el("p", { class: "hint" }, "No spells written down yet. Use Edit to add them."),
    ];
  }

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
