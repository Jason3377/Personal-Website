// Builds the menu, the home page and the section pages from content.js.
// You normally don't need to touch this file.
(function () {
  const root = new URL("../", document.currentScript.src);
  const site = window.SITE;

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) node.setAttribute(key, value);
    node.append(...children.filter((child) => child != null));
    return node;
  }

  const main = document.querySelector("main");

  if (!site) {
    main.append(el("p", {}, "The page list could not be loaded. Check content.js for a typo, such as a missing comma."));
    return;
  }

  // Which folder are we in? "" is the home page.
  const path = decodeURIComponent(location.pathname.slice(root.pathname.length));
  const current = path.split("/").slice(0, -1)[0] || "";
  const section = site.sections.find((entry) => entry.folder === current);

  // On the web, folder addresses are enough. When a file is opened straight
  // from the computer, the browser needs the full file name.
  const page = (folder) =>
    new URL(folder + (location.protocol === "file:" ? "index.html" : ""), root).href;
  const colour = (entry) => "colour-" + entry.colour; // defined in style.css

  function buildHeader() {
    const links = site.sections.map((entry) => {
      const link = el("a", { href: page(entry.folder + "/") }, entry.title);
      if (entry === section) link.setAttribute("aria-current", "true");
      return link;
    });
    document.body.prepend(
      el("header", { class: "site-header" },
        el("a", { class: "site-name", href: page("") }, site.name),
        el("nav", { "aria-label": "Sections" }, ...links))
    );
  }

  // The question, with one giant button per section
  function buildHome() {
    document.title = site.name;
    const buttons = site.sections.map((entry) => {
      const topics = entry.topics.map((topic) => el("span", { class: "topic" }, topic));
      return el("a", { class: "answer " + colour(entry), href: page(entry.folder + "/") },
        el("span", { class: "word" }, entry.answer),
        ...topics);
    });
    main.append(
      el("h1", {}, site.question),
      el("div", { class: "answers" }, ...buttons)
    );
  }

  function buildSection() {
    if (!section) {
      main.append(el("p", {}, 'The folder "' + current + '" is not listed in content.js yet.'));
      return;
    }
    document.title = section.title + " – " + site.name;
    const sheets = section.items.map((item) =>
      el("li", {},
        el("a", { class: "sheet", href: page(section.folder + "/" + item.folder + "/") },
          el("h2", {}, item.title),
          item.description ? el("p", {}, item.description) : null,
          item.date ? el("p", { class: "date" }, item.date) : null)));
    main.append(
      el("div", { class: "open-folder " + colour(section) },
        el("h1", { class: "tab" }, section.title),
        el("div", { class: "face" },
          el("p", {}, section.description),
          sheets.length
            ? el("ul", { class: "sheets" }, ...sheets)
            : el("p", { class: "sheet empty" }, "Nothing in here yet. Come back later.")))
    );
  }

  function buildBackLink() {
    if (!section) return;
    main.prepend(el("a", { class: "back " + colour(section), href: page(section.folder + "/") }, "Back to " + section.title));
  }

  // The home page has no menu, because its two buttons do that job.
  if (document.body.dataset.type !== "home") buildHeader();

  const builders = { home: buildHome, section: buildSection, page: buildBackLink };
  builders[document.body.dataset.type]();
})();
