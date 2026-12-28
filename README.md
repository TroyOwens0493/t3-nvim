# t3-nvim

T3 Code set up like my nvim: a theme with tokyonight moon (the default
style of folke/tokyonight.nvim, which my config loads with no `setup()` call),
JetBrainsMono Nerd Font everywhere, and a few things from `lua/first/set.lua`,
plus a custom frontend whose composer edits like vim, with my `remap.lua` keymaps.
See [Vim composer](#vim-composer).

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
- **Statusline**: with the vim composer, one bar in StatusLine colors sits at
  the bottom of the chat column: `-- INSERT --` (or a search or message), then
  any keys still being typed and the ruler.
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
| `frontend/T3_VERSION` | The T3 Code release the vim composer is built on. It must match the installed app. |
| `frontend/patches/` | The vim composer, as commits on top of that release. |
| `scripts/build-frontend.sh` | Clones T3 Code at `T3_VERSION` into `frontend/t3code` (ignored by git), applies the patches, and builds the web app. |
| `scripts/export-frontend-patch.sh` | Saves commits made in `frontend/t3code` back to `frontend/patches/`. |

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

## Vim composer

T3 Code's desktop app can load a custom frontend. This one is T3 Code's own web
app with vim editing in the composer, kept here as patches on the release in
`frontend/T3_VERSION` (T3 Code's history is too big to keep in this repo).

- Vim modes, motions, operators, text objects, counts, `.`, `u`/`Ctrl-r` and `/`
  search, from a vendored copy of [vim-prosemirror](https://github.com/KevinChristian30/vim-prosemirror).
- My `remap.lua` keymaps that apply to text: leader is Space, `<C-c>`, `J`,
  `nr`/`pr`, `<C-d>`/`<C-u>` centering, `Q`, visual `J`/`K`, `<leader>y`/`Y`,
  `<leader>d`, and visual `<leader>p`. Multi-key maps wait 1 s, like `timeoutlen`.
- In insert mode, `Ctrl-W` deletes the word before the cursor.
- `<C-w>` then `h`, `j`, `k` or `l` moves between panes by their place on screen: the
  sidebar, the conversation, the composer, the terminal drawer, and the right panel
  (a PR guide, files, a diff) or a side chat's own conversation and composer. When several
  panes are on that side, it goes to the last one used. It works everywhere except the
  composer's insert mode and a web page open in the Browser panel, where `F6` leaves the page.
- `<C-w>` was T3's shortcut to close a panel tab or terminal; that is now `<C-w>c`.
- `j` and `k` move by the line as displayed, so each wrapped line of a long
  message is a line (like `gj`/`gk`). `V` selects displayed lines too, and
  `d`, `y` or `c` on part of a wrapped paragraph act on just that text. `dj`/`dk`
  use whole lines.
- `$` and `A` go to the end of the displayed line too (like `g$`). With an operator, `$`
  still means the end of the paragraph, as do `D` and `C`.
- Line numbers beside the composer, like `set number relativenumber`, counting
  wrapped lines, in LineNr and CursorLineNr.
- Registers work as in my nvim, which doesn't set `clipboard=unnamedplus`:
  `y`/`d`/`p` use vim's own register, and only `<leader>y` writes the system clipboard.
- The composer starts in normal mode, as does each thread's draft. With focus
  elsewhere in the chat, `i`, `a`, `I`, `A`, `o` and `O` focus the composer in
  insert mode; other keys keep T3's type-anywhere, and motions need focus.
  Escape in normal mode, with nothing to cancel, still stops the agent.
- Enter never sends: it adds a line in insert mode and moves down a line in
  normal mode. `:w` sends the message and `:q` stops the agent; other `:`
  commands report E492.
- `~` switches case, which vim-prosemirror lacks: `[count]~` in normal mode,
  or the selection in visual mode.

### Set up a machine

```sh
./scripts/build-frontend.sh
```

It needs git, and mise or the Node and pnpm versions T3 Code pins. Then, in
the desktop app, open **View → Use Custom Frontend…** (tap Alt on Linux to show
the menu), choose the folder it prints (`frontend/t3code/apps/web/dist` in this
repo), and choose **Trust and Use**. **View → Restore Bundled Frontend** undoes it.

### Change it

Edit and commit in `frontend/t3code`, test there, then run
`./scripts/export-frontend-patch.sh` and commit the new patches here. The fork's
tests for the composer are in `apps/web/src/vim/composerVim.browser.test.ts`.

### When T3 Code updates

The frontend must match the installed app's version (**About T3 Code**). In
`frontend/t3code`, rebase the `t3-nvim` branch onto the new release tag, fix any
conflicts, run the tests, put the new tag in `frontend/T3_VERSION`, and export
the patches. On other machines, pull and run `./scripts/build-frontend.sh`.
