# Personal website

Live at <https://hucheng.student.sph-test.ethz.ch>. Every change on the `main` branch is published automatically.

## Outline

```
index.html              Home page, asks "Are you serious?"
content.js              The question, the buttons and the list of all pages  <- edit this one
serious/                Yes 🤓: work, study, serious stuffs
fun/                    No 😎: play, travel, fun stuffs
miscellaneous/          Only forwards the old address of the D&D page
_template/new-page/     Blank page to copy
assets/                 Design (colours, fonts) and the code that builds the pages
```

Each page gets its own folder inside a section, together with its pictures:

```
serious/
  index.html            The section page, builds its list by itself
  my-project/
    index.html          The page
    photo.jpg           A picture used on it
```

## Add a page

1. Copy the folder `_template/new-page` into a section and rename it, for example `serious/my-project`. Use lowercase letters and hyphens, no spaces.
2. Open its `index.html` and write your content.
3. In `content.js`, add the page to the section's `items`. There is an example to copy.

## Change the home page

- **Words and emojis:** edit `question`, `answer` and `topics` in `content.js`.
- **Colours:** change `--yes` and `--no` at the top of `assets/style.css`. The home page and the section pages all follow.

## Good to know

- This repository and the website are public. Never put passwords or private files in it.
- The server has a 200 MB limit, so shrink large pictures and put videos elsewhere.
- If a change doesn't show up, reload with Cmd + Shift + R.
- Phones can keep old copies of files for a while. The `?v=4` after `content.js`, `site.js` and `style.css` in each page makes them fetch new ones. After a big change to one of these files, raise the number in every page (in VS Code: **Edit > Replace in Files**, `?v=4` to `?v=5`).
- To preview on your computer, double-click `index.html`.
