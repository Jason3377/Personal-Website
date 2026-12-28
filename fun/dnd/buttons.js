// The round orange buttons, and the menu for choosing several things at once.
//
// ROUND BUTTONS. Both start hollow and fill up when clicked.
//
//   BUTTONS.usage("Second Wind, use 1", false, (used) => { ... })   white cross
//   BUTTONS.yesNo("Wear the Shield", true, (yes) => { ... })        white dot
//
// 1. The label says what the button is for. Screen readers read it out and it
//    shows when you hover over the button.
// 2. true means the button starts filled, false means hollow.
// 3. The function runs after every click and gets the new state, true or false.
//
// MULTI-SELECT MENU. A row of buttons, and any number of them can be on.
//
//   BUTTONS.multiSelect("Spell levels", [[0, "Cantrips"], [1, "Level 1"]], [1], (chosen) => { ... })
//
// 1. The label says what the menu is for. Screen readers read it out.
// 2. The options, each with a value for the code and a text to show.
// 3. The values that are on at the start. [] means none.
// 4. The function runs after every click and gets all chosen values, such as [0, 1].
//
// Each one returns something you can put on the page. The look is in style.css
// under "Round buttons" and "Multi-select menu", and buttons.html shows them all.
(function () {
  function roundButton(kind, label, filled, onchange) {
    const node = document.createElement("button");
    node.type = "button";
    node.className = "round " + kind;
    node.title = label;
    node.setAttribute("aria-label", label);
    node.setAttribute("aria-pressed", Boolean(filled));
    node.addEventListener("click", () => {
      const now = node.getAttribute("aria-pressed") !== "true";
      node.setAttribute("aria-pressed", now);
      onchange?.(now);
    });
    return node;
  }

  function multiSelect(label, options, chosen, onchange) {
    const on = new Set(chosen);
    const menu = document.createElement("div");
    menu.className = "multi-select";
    menu.setAttribute("role", "group");
    menu.setAttribute("aria-label", label);
    for (const [value, text] of options) {
      const node = document.createElement("button");
      node.type = "button";
      node.textContent = text;
      node.setAttribute("aria-pressed", on.has(value));
      node.addEventListener("click", () => {
        if (on.has(value)) on.delete(value);
        else on.add(value);
        node.setAttribute("aria-pressed", on.has(value));
        onchange?.([...on]);
      });
      menu.append(node);
    }
    return menu;
  }

  window.BUTTONS = {
    usage: (label, used, onchange) => roundButton("usage", label, used, onchange),
    yesNo: (label, yes, onchange) => roundButton("yes-no", label, yes, onchange),
    multiSelect,
  };
})();
