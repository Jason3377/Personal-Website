// The round orange buttons. Both start hollow and fill up when clicked.
//
//   BUTTONS.usage("Second Wind, use 1", false, (used) => { ... })   white cross
//   BUTTONS.yesNo("Wear the Shield", true, (yes) => { ... })        white dot
//
// 1. The label says what the button is for. Screen readers read it out and it
//    shows when you hover over the button.
// 2. true means the button starts filled, false means hollow.
// 3. The function runs after every click and gets the new state, true or false.
//
// Each one returns a button that you can put on the page. The look is in
// style.css under "Round buttons", and buttons.html shows them all.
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

  window.BUTTONS = {
    usage: (label, used, onchange) => roundButton("usage", label, used, onchange),
    yesNo: (label, yes, onchange) => roundButton("yes-no", label, yes, onchange),
  };
})();
