# Solis guide

The website for [Solis](https://solis.dalesnail.com), a guild hub addon for WoW Forever. GitHub turns these files into the site by itself. There is nothing to install or build: save a change here and the site updates within a few minutes.

## Change a page

Every page is a `.md` file in this folder, such as `raids-and-signups.md`.

- **In a browser:** open the file on GitHub, click the pencil, edit, then **Commit changes**.
- **On your PC:** clone the repo, edit the file in any text editor, then commit and push.

Keep the block between the two `---` lines at the top. It holds the page's title and description.

## How to write things

| You want | Write |
|---|---|
| A heading | `## Heading`, or `### Heading` for a smaller one under it |
| Bold | `**bold**` |
| A link to another page | `[Raids](raids-and-signups.md)` |
| A command | `` `/solis` `` |
| A picture | `![What it shows](images/lineup.png)` |
| A highlighted box | The text, then `{: .note .tip}` on the next line. Also `.important` and `.warning` |
| A Solis window to try | The text, then `{: data-demo="raider"}` on the next line. The others are `lead`, `signup`, `newraid`, `lineup`, `aboutme` and `loot` |

The "On this page" box makes itself from the headings, once a page has three or more. To leave it off a page, add `toc: false` under the description at the top.

## Search

Search updates itself with every change to a page. To teach it another word players use, add it to the list at the top of `assets/search.js`.

## Swap a picture

Put the new picture in `images` with the same name as the old one. To use a new name, change it in the page too.

## Add a page

1. Copy an existing `.md` file and give it a new name, in lower case with dashes.
2. Change its title and description at the top, and write the page.
3. Add it to the menu in `_data/menu.yml`.

## After a Solis release

- In `whats-new.md`, change the "Next version" heading to the version number and date, or add a new heading with the changes. End each line with a link to the part of the guide that explains it.
- Update `solis_version` in `_config.yml`. It shows at the bottom of every page.
- The windows to try (the `demo` folder) are built from Solis itself, with `tools/webdemo` in the Solis repo. Rebuild them so they match the release. Don't edit that folder by hand.

## Bug reports

Reports from the site land under **Issues** in this repo. The questions on the form are in `.github/ISSUE_TEMPLATE/bug.yml`.

## Where the rest is

`_layouts/default.html` is the frame around every page, and `assets/style.css` holds the colors and sizes.
