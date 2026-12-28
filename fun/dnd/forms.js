// Form controls that write straight into an object. The Customization tab and the
// subclass form both use them. app.js calls FORMS(helpers) once.
//
// "id" is the id of the box on the page, "object" and "key" say what it changes. For
// example text("custom-name", feat, "name") changes feat.name.
window.FORMS = function ({ el, button }) {
  const CUSTOM = window.CUSTOM;

  const ACTION_TYPES = [["action", "Action"], ["bonus", "Bonus action"], ["reaction", "Reaction"], ["other", "Other"]];
  const DAMAGE_TYPES = CUSTOM.DAMAGE_TYPES.map((name) => [name.toLowerCase(), name]);
  const RECHARGE = Object.entries(CUSTOM.RECHARGE).map(([key, { label }]) => [key, label]);
  const MARKDOWN_HINT = "You can use Markdown: **bold**, *italic*, # Title, - list, > quote and [link](https://…).";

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

  // The × that takes one entry out of a list. "redraw" gets the id to put the cursor on.
  function removeButton(label, list, index, focusId, redraw) {
    return button("×", () => {
      list.splice(index, 1);
      redraw(focusId);
    }, { class: "remove", title: "Remove", "aria-label": "Remove " + label });
  }

  // "Changes to your numbers", one row per change: which number, what happens to it, and
  // by how much. "poolNames" are the limited uses that can be changed. "prefix" keeps the
  // ids apart when there is more than one of these on the page.
  function effectFields(effects, poolNames, redraw, prefix = "") {
    const pools = new Set(poolNames);
    // Keep a saved choice in the menu, even if this character doesn't have those uses now.
    for (const { target } of effects) if (target.startsWith("uses:")) pools.add(target.slice(5));
    const targets = { "": [["", "Choose what to change"]], ...CUSTOM.targets([...pools]) };

    const rows = effects.map((effect, index) => {
      const named = (label) => ({ "aria-label": label + " of change " + (index + 1) });
      const options = CUSTOM.findTarget(effect.target)?.[2] || ["add", "set", "least"];
      return el("li", {},
        menu(prefix + "effect-target-" + index, effect, "target", targets, () => {
          const allowed = CUSTOM.findTarget(effect.target)?.[2] || ["add"];
          if (!allowed.includes(effect.how)) effect.how = allowed[0];
          redraw();
        }, named("Number")),
        menu(prefix + "effect-how-" + index, effect, "how", options.map((how) => [how, CUSTOM.HOW[how]]), () => redraw(), named("Kind")),
        CUSTOM.needsAmount(effect.how) && text(prefix + "effect-amount-" + index, effect, "amount", { maxlength: 60, placeholder: "Amount", ...named("Amount") }),
        removeButton("change " + (index + 1), effects, index, prefix + "add-effect", redraw));
    });
    return [
      el("ul", { class: "items changes" }, rows),
      button("Add a change", () => {
        effects.push({ target: "", how: "add", amount: "" });
        redraw(prefix + "effect-target-" + (effects.length - 1));
      }, { id: prefix + "add-effect" }),
      el("p", { class: "hint" }, "An amount is a number such as 2 or -1. It can also be worked out for you: use level, proficiency, speed or an ability such as dex (its modifier), as in “13 + dex”, “2 * level” or “level / 2”. Results are rounded down."),
      el("p", { class: "hint" }, "“At least” only counts when your own number is lower, like a belt that makes your Strength 21."),
    ];
  }

  // Returns [what is wrong, id of the box] for the first bad change, or nothing.
  function effectProblem(effects, prefix = "") {
    for (const [index, effect] of effects.entries()) {
      if (!effect.target) return ["Choose what to change, or remove that row.", prefix + "effect-target-" + index];
      if (CUSTOM.needsAmount(effect.how) && !CUSTOM.isFormula(effect.amount)) {
        return ["“" + effect.amount + "” isn't an amount I can work out. Try a number, or something like 13 + dex.", prefix + "effect-amount-" + index];
      }
    }
  }

  // Takes the spaces off both ends of these texts.
  function tidy(object, ...keys) {
    for (const key of keys) object[key] = object[key].trim();
  }

  return { ACTION_TYPES, DAMAGE_TYPES, RECHARGE, MARKDOWN_HINT, text, menu, tick, wide, removeButton, effectFields, effectProblem, tidy };
};
