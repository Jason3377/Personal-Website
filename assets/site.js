// Builds the menu, the home page and the section pages from content.js.
// You normally don't need to touch this file.
(function () {
  const root = new URL("../", document.currentScript.src);
  const site = window.SITE;
  const COLOURS = 5; // folder colours defined in style.css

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
  const sectionIndex = site.sections.findIndex((section) => section.folder === current);
  const section = site.sections[sectionIndex];

  // On the web, folder addresses are enough. When a file is opened straight
  // from the computer, the browser needs the full file name.
  const page = (folder) =>
    new URL(folder + (location.protocol === "file:" ? "index.html" : ""), root).href;
  const colour = (index) => "colour-" + ((index % COLOURS) + 1);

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

  function buildHome() {
    document.title = site.name;
    const drawer = site.sections.map((entry, index) => {
      const count = entry.items.length;
      const label = count === 0 ? "Empty for now" : count === 1 ? "1 page" : count + " pages";
      return el("li", { class: colour(index), style: "--position:" + (index % 3) },
        el("a", { class: "folder", href: page(entry.folder + "/") },
          el("h2", { class: "tab" }, entry.title),
          el("div", { class: "face" },
            el("p", {}, entry.description),
            el("p", { class: "count" }, label))));
    });
    main.append(
      el("div", { class: "intro" }, el("h1", {}, site.name), el("p", {}, site.intro)),
      el("ul", { class: "drawer" }, ...drawer)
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
      el("div", { class: "open-folder " + colour(sectionIndex) },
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
    main.prepend(el("a", { class: "back " + colour(sectionIndex), href: page(section.folder + "/") }, "Back to " + section.title));
  }

  buildHeader();
  const builders = { home: buildHome, section: buildSection, page: buildBackLink };
  builders[document.body.dataset.type]();
})();
