# t3-nvim

A T3 Code theme that looks like my nvim setup: tokyonight moon (the default
style of folke/tokyonight.nvim, which my config loads with no `setup()` call),
JetBrainsMono Nerd Font everywhere, and a few things from `lua/first/set.lua`.

## What it does

- **Colors**: every T3 color role comes from a tokyonight highlight group
  (Normal, NormalFloat, StatusLine, CursorLine, Visual, PmenuSel, Search,
  IncSearch, LineNr, ...), read from nvim itself.
- **Syntax**: chat code blocks use tokyonight treesitter colors. Markdown
  headings, links, list markers and inline code use tokyonight's markdown groups.
- **Diffs**: added, deleted and changed colors are tokyonight's `git.add`,
  `git.delete` and `git.change`.
- **Rounded floats** (`winborder=rounded`): menus, popovers, dialogs and
  tooltips are NormalFloat with a rounded FloatBorder. The composer is a
  telescope prompt: its border turns TelescopePromptBorder orange on focus.
- **Statusline**: the chat header uses StatusLine colors and shows a mode
  block, `NORMAL`, or `INSERT` while the composer has focus.
- **Code blocks** look like nvim windows: a winbar header, a line-number column
  (LineNr) with a sign column, `colorcolumn=80`, `tabstop=4`, and `nowrap`.
- **Cursor** (`guicursor=""`): a block caret where Chromium supports
  `caret-shape`.

## Files

| Path | What |
| --- | --- |
| `scripts/dump-tokyonight.lua` | Loads the installed tokyonight in headless nvim and writes the palette and resolved highlight groups to `src/tokyonight-moon.json`. |
| `src/tokyonight-moon.json` | That dump. Everything else reads colors from here. |
| `src/theme.css` | The hand-written CSS. It only uses `--tn-*` tokens. |
| `build.mjs` | Maps groups to T3 color roles and syntax roles, generates the tokens and remap rules, and writes `dist/`. |
| `dist/tokyonight-moon.theme.json` | The published theme (what T3 Code is using now). |
| `dist/tokyonight-moon-nvim.t3theme.json` | The same theme plus a syntax palette, for import. See below. |
| `scripts/install.sh` | Builds and copies the published theme into `~/.t3/userdata/themes/`. |

## Usage

```sh
# After a tokyonight update (or to change the style):
nvim --headless -u NONE -c "luafile scripts/dump-tokyonight.lua" -c "qa!"

# After editing src/theme.css or build.mjs:
./scripts/install.sh
```

T3 Code watches its themes directory, so connected windows pick up a new build
on their own. Switch to the theme once with Settings > Appearance, or ask an
agent to run `t3_theme_set` with themeId `tokyonight-moon`. To undo, pick any
other theme there (`omarchy` was the previous one).

## Syntax colors in diffs: import the second file

Published themes can't carry a syntax palette, so `tokyonight-moon` recolors
code blocks with CSS. It matches T3's default code colors (pierre-dark) and
swaps each one for a tokyonight color. That has two limits:

- Pierre-dark gives some roles one color, so they share one tokyonight color
  too. For example, variables and properties both become `@variable`.
- Diff bodies render inside a shadow root that theme CSS can't reach, so diffs
  keep pierre-dark token colors.

T3 Code does support a per-theme syntax palette for themes added in the app.
`dist/tokyonight-moon-nvim.t3theme.json` carries one, mapped role by role from
tokyonight's treesitter groups. It colors both code blocks and diffs. To use it,
open Settings > Appearance > Add a theme, pick that file, and select
"Tokyonight Moon (nvim syntax)". It's stored in this app's local storage, so
`install.sh` doesn't update it. Re-import it after a rebuild.

## Notes

- Line numbers are absolute. With no cursor in a code block, there is nothing
  for `relativenumber` to count from.
- The number column is one generated column clipped to the code's height,
  because the highlighter emits no per-line elements. It numbers up to 999
  lines. Code never wraps, so numbers and lines always align. This overrides
  T3's word-wrap setting and the wrap button in code blocks.
- The pierre-dark colors in `build.mjs` come from T3 Code 0.1.16. If a T3 update
  changes its default code palette, the remap rules stop matching and code
  blocks fall back to T3's colors. The imported theme isn't affected.
