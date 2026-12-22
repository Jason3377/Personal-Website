# Personal website

Live at <https://hucheng.student.sph-test.ethz.ch>. Every change on the `main` branch is published automatically.

## Outline

```
index.html              Home page, shows one folder per section
content.js              The list of all sections and pages  <- edit this one
eth/                    Section "ETH related"
miscellaneous/          Section "Miscellaneous"
_template/new-page/     Blank page to copy
assets/                 Design (colours, fonts) and the code behind the menu
```

Each page gets its own folder inside a section, together with its pictures:

```
eth/
  index.html            The section page, builds its list by itself
  my-project/
    index.html          The page
    photo.jpg           A picture used on it
```

## Add a page

1. Copy the folder `_template/new-page` into a section and rename it, for example `eth/my-project`. Use lowercase letters and hyphens, no spaces.
2. Open its `index.html` and write your content.
3. In `content.js`, add the page to the section's `items`. There is an example to copy.

## Add a section

1. Copy the `index.html` from `miscellaneous` into a new folder at the top level, for example `travel/index.html`.
2. In `content.js`, copy a whole section block and change `folder`, `title` and `description`. Leave `items: []` empty.

The home page and the menu update by themselves.

## Good to know

- This repository and the website are public. Never put passwords or private files in it.
- The server has a 200 MB limit, so shrink large pictures and put videos elsewhere.
- If a change doesn't show up, reload with Cmd + Shift + R.
- To preview on your computer, double-click `index.html`.
