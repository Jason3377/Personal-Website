// Opens a preview picture full screen. A click anywhere or the Esc key closes it.
(function () {
  const viewer = document.createElement("dialog");
  const picture = document.createElement("img");
  viewer.className = "viewer";
  viewer.append(picture);
  document.body.append(viewer);

  for (const link of document.querySelectorAll(".preview a")) {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return; // opens a new tab as usual
      event.preventDefault();
      picture.src = link.href;
      picture.alt = link.querySelector("img").alt;
      viewer.showModal();
    });
  }

  viewer.addEventListener("click", () => viewer.close());
})();
