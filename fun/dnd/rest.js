// Hit Points, Hit Dice and Exhaustion at the top of the sheet, and the Short and Long Rest.
// The rules are those of the System Reference Document 5.2.1.
//
// What is saved with the character, in character.health:
//   lost        Hit Points lost, so the current ones are the maximum minus this
//   temp        Temporary Hit Points
//   diceUsed    Hit Dice spent
//   exhaustion  0 to 6. calculate() in character.js takes it off the numbers.
//
// app.js calls REST_PANEL(helpers) once and gets back the function that draws the part.
(function () {
  const PACT_SLOTS = "Pact Magic slots"; // the name app.js saves a Warlock's slots under

  const currentHitPoints = (character, sheet) => Math.max(0, sheet.hitPoints - character.health.lost);
  const diceLeft = (character, sheet) => Math.max(0, sheet.hitDie.count - character.health.diceUsed);

  // ---------- What a rest gives back ----------

  // Both change "saved", a character, and return the message to show afterwards.
  // "rolls" are the Hit Points regained with each Hit Die.
  function shortRest(saved, sheet, rolls) {
    const { health, used } = saved;
    const healed = rolls.reduce((total, roll) => total + roll, 0);
    health.lost = Math.max(0, Math.min(health.lost, sheet.hitPoints) - healed);
    health.diceUsed += rolls.length;

    const actions = window.ACTIONS.actionsFor(saved, sheet);
    const back = new Set([...window.CUSTOM.rest(saved, "short"), ...window.SUBCLASS.rest(saved, "short")]);
    for (const { uses } of actions) {
      // Homemade things are done above. Actions that share their uses count once.
      if (!uses || !uses.short || !used[uses.key] || uses.key.startsWith("custom:") || back.has(uses.pool)) continue;
      used[uses.key] = uses.short === "all" ? 0 : Math.max(0, Math.min(uses.count, used[uses.key]) - uses.short);
      back.add(uses.pool);
    }
    if (used[PACT_SLOTS]) {
      used[PACT_SLOTS] = 0;
      back.add(PACT_SLOTS);
    }

    const message = ["Short Rest finished."];
    if (rolls.length) message.push("You regained up to " + healed + " Hit Points.");
    if (back.size) message.push("Uses came back for " + [...back].join(", ") + ".");
    // Rangers get rid of some Exhaustion with Tireless, at level 10.
    if (health.exhaustion && saved.class === "Ranger" && saved.level >= 10) {
      health.exhaustion--;
      message.push("Tireless lowered your Exhaustion by 1.");
    }
    for (const { name, uses } of actions) {
      const recovers = ["Arcane Recovery", "Natural Recovery", "Sorcerous Restoration"].includes(name);
      if (recovers && uses.count > (used[uses.key] || 0)) message.push("You can use " + name + " now, see the Actions tab.");
    }
    return message.join(" ");
  }

  function longRest(saved) {
    const { exhaustion } = saved.health;
    saved.health = { lost: 0, temp: 0, diceUsed: 0, exhaustion: Math.max(0, exhaustion - 1) };
    window.CUSTOM.rest(saved, "long");
    window.SUBCLASS.rest(saved, "long");
    // Everything built in returns, spell slots included.
    for (const key of Object.keys(saved.used)) if (!key.startsWith("custom:")) delete saved.used[key];

    const message = ["Long Rest finished. Your Hit Points, Hit Dice, spell slots and limited uses are back."];
    if (exhaustion) message.push("Your Exhaustion went down by 1.");
    if (saved.species === "Human") message.push("You gain Heroic Inspiration.");
    return message.join(" ");
  }

  // ---------- The part of the sheet ----------

  window.REST_PANEL = function ({ el, field, number, button }) {
    const { signed } = window.CHARACTER;

    // The rest being taken, as { character: id, length, rolls }, or the message after one,
    // as { character: id, message }. It is kept here, so that redrawing doesn't lose it.
    let state = null;

    return function restPanel(character, sheet, { save, saveUses, change, redraw }) {
      const { health } = character;
      const current = currentHitPoints(character, sheet);
      const dice = diceLeft(character, sheet);
      if (state?.character !== character.id) state = null;

      // Draws the header again and puts the cursor on the part with this id.
      function show(next, focusId) {
        state = next && { character: character.id, ...next };
        redraw();
        document.getElementById(focusId)?.focus({ preventScroll: true });
      }

      function boxes() {
        const exhaustion = el("select", { id: "exhaustion", onchange: () => change((saved) => { saved.health.exhaustion = Number(exhaustion.value); }) },
          Array.from({ length: 7 }, (_, level) => el("option", { value: level }, level === 0 ? "None" : level === 6 ? "6 (dead)" : "Level " + level)));
        exhaustion.value = health.exhaustion;
        const box = (id, value, max, write, store = save) => number(id, value, 0, max, (typed) => store((saved) => write(saved.health, typed)));
        return el("div", { class: "fields vitals" },
          field("Current Hit Points", box("hp-now", current, sheet.hitPoints, (saved, typed) => { saved.lost = sheet.hitPoints - typed; })),
          field("Temporary Hit Points", box("hp-temp", health.temp, 999, (saved, typed) => { saved.temp = typed; })),
          field("Hit Dice left (d" + sheet.hitDie.sides + ")", box("dice-left", dice, sheet.hitDie.count, (saved, typed) => { saved.diceUsed = sheet.hitDie.count - typed; }, saveUses)),
          field("Exhaustion", exhaustion));
      }

      function finish(rest) {
        let message = "";
        // If saving fails, the sheet says so and the rest stays open.
        if (save((saved) => { message = rest(saved); })) show({ message }, "rest-short");
      }

      const cancel = (length) => button("Cancel", () => show(null, "rest-" + length));

      function shortPanel({ rolls }) {
        const modifier = sheet.mods.con;
        const { sides } = sheet.hitDie;
        const healed = rolls.reduce((total, roll) => total + roll, 0);
        const left = dice - rolls.length;
        const full = current + healed >= sheet.hitPoints;
        const add = (rolled) => show({ length: "short", rolls: [...rolls, Math.max(1, rolled + modifier)] }, "roll-die");

        const typed = el("input", { id: "own-roll", type: "number", inputmode: "numeric", min: 1, max: sides });
        const addTyped = () => {
          const rolled = Math.round(Number(typed.value));
          if (rolled >= 1 && rolled <= sides) add(rolled);
          else typed.focus();
        };
        typed.addEventListener("keydown", (event) => { if (event.key === "Enter") addTyped(); });

        return [
          el("h2", {}, "Short Rest"),
          el("p", {}, "1 hour of quiet. Spend as many Hit Dice as you like, one after the other. Each gives back its roll " + signed(modifier) + " (Constitution), at least 1."),
          rolls.length > 0 && el("p", {}, "Regained: " + rolls.join(" + ") + (rolls.length > 1 ? " = " + healed : "") + ". ",
            el("strong", {}, "Hit Points: " + Math.min(sheet.hitPoints, current + healed) + " of " + sheet.hitPoints + ".")),
          full || !left
            ? el("p", { class: "hint" }, full ? "You are at full Hit Points." : "No Hit Dice left.")
            : el("div", { class: "actions roll-dice" },
              button("Roll a d" + sides + " (" + left + " left)", () => add(1 + Math.floor(Math.random() * sides)), { id: "roll-die" }),
              el("label", { for: "own-roll" }, "or type your own roll"), typed, button("Add", addTyped)),
          el("p", { class: "hint" }, "Interrupted by a fight, damage or casting a spell? Then the rest gives nothing, so press Cancel."),
          el("div", { class: "actions" },
            button("Finish Short Rest", () => finish((saved) => shortRest(saved, sheet, rolls)), { class: "primary", id: "finish-rest" }),
            cancel("short")),
        ];
      }

      function longPanel() {
        return [
          el("h2", {}, "Long Rest"),
          el("p", {}, (character.species === "Elf" ? "4 hours, thanks to Trance." : "At least 8 hours, 6 of them asleep.") + " After one, wait at least 16 hours before the next."),
          el("p", {}, "This brings back all Hit Points, Hit Dice, spell slots and limited uses, removes Temporary Hit Points, and lowers Exhaustion by 1."),
          el("p", { class: "hint" }, "Interrupted after at least 1 hour? Then take a Short Rest instead."),
          el("div", { class: "actions" },
            button("Finish Long Rest", () => finish(longRest), { class: "primary", id: "finish-rest" }),
            cancel("long")),
        ];
      }

      // Opens a rest. It needs at least 1 Hit Point, also after typing in a new number.
      function open(length) {
        if (currentHitPoints(character, sheet) < 1) show({ message: "You need at least 1 Hit Point to start a rest." }, "rest-" + length);
        else show({ length, rolls: [] }, "finish-rest");
      }

      return [
        boxes(),
        el("div", { class: "actions" },
          button("Short Rest", () => open("short"), { id: "rest-short" }),
          button("Long Rest", () => open("long"), { id: "rest-long" })),
        el("p", { class: "rest-message", role: "status" }, state?.message),
        state?.length && el("section", { class: "note rest" }, state.length === "short" ? shortPanel(state) : longPanel()),
      ];
    };
  };

  window.REST = { shortRest, longRest, currentHitPoints, diceLeft };
})();
