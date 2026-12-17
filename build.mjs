// Build the tokyonight moon T3 Code theme from nvim's own highlight groups.
//
//   node build.mjs
//
// Inputs:  src/tokyonight-moon.json (from scripts/dump-tokyonight.lua)
//          src/theme.css
// Outputs: dist/tokyonight-moon.theme.json
//            What t3_theme_set publishes: colors and CSS. Published themes
//            cannot carry a syntax palette, so the CSS remaps T3's default
//            code colors in chat code blocks instead.
//          dist/tokyonight-moon-nvim.t3theme.json
//            The same theme plus a tokyonight syntax palette, for
//            Settings > Appearance > Add a theme. This one also colors
//            syntax inside diffs.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const here = new URL(".", import.meta.url);
const data = JSON.parse(readFileSync(new URL("src/tokyonight-moon.json", here), "utf8"));
const p = data.palette;
const g = (name) => {
  const group = data.groups[name];
  if (!group) throw new Error(`group ${name} missing from src/tokyonight-moon.json`);
  return group;
};
const fg = (name) => g(name).fg ?? fail(`${name} has no fg`);
const bg = (name) => g(name).bg ?? fail(`${name} has no bg`);
function fail(msg) {
  throw new Error(msg);
}

// Blend `color` over `base` (both #rrggbb), like tokyonight's util.blend.
function blend(color, alpha, base) {
  const c = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  const b = [1, 3, 5].map((i) => parseInt(base.slice(i, i + 2), 16));
  return "#" + c.map((v, i) => Math.round(alpha * v + (1 - alpha) * b[i]).toString(16).padStart(2, "0")).join("");
}

const FONT = '"JetBrainsMono Nerd Font", "JetBrains Mono", monospace';
const MAX_LINE_NUMBERS = 999;

// ---- T3 color roles ------------------------------------------------------

const normalBg = bg("Normal");
const normalFg = fg("Normal");

const colors = {
  canvas: normalBg,
  chrome: bg("StatusLine"),
  toolbar: bg("StatusLine"),
  toolbarForeground: fg("StatusLine"),
  toolbarBorder: fg("WinSeparator"),
  toolbarControl: bg("StatusLine"),
  toolbarControlForeground: fg("StatusLine"),
  toolbarControlHover: bg("CursorLine"),
  surface: normalBg,
  surfaceRaised: bg("NormalFloat"),
  surfaceOverlay: bg("NormalFloat"),
  text: normalFg,
  textMuted: p.fg_dark,
  border: fg("LineNr"),
  input: fg("LineNr"),
  focus: p.blue,
  accent: p.blue,
  accentForeground: p.black,
  secondary: bg("CursorLine"),
  secondaryForeground: normalFg,
  muted: bg("CursorLine"),
  mutedForeground: p.fg_dark,
  placeholder: p.dark3,
  secondaryLabel: p.dark5,
  iconMuted: p.dark5,
  error: p.red,
  errorForeground: p.red,
  errorSurface: blend(p.red, 0.15, normalBg),
  warning: p.yellow,
  warningForeground: p.yellow,
  warningSurface: blend(p.yellow, 0.12, normalBg),
  update: p.teal,
  updateForeground: p.teal,
  updateSurface: blend(p.teal, 0.12, normalBg),
  accentSurface: bg("Visual"),
  accentSurfaceForeground: normalFg,
  messageSurface: bg("CursorLine"),
  messageForeground: normalFg,
  messageAction: p.blue,
  messageActionForeground: p.black,
  messageActionHover: p.blue1,
  codeBackground: normalBg,
  codeForeground: normalFg,
  searchMatchBackground: bg("Search"),
  searchMatchForeground: fg("Search"),
  searchMatchActiveBackground: bg("IncSearch"),
  searchMatchActiveForeground: fg("IncSearch"),
  sidebar: p.bg_sidebar,
  sidebarForeground: p.fg_sidebar,
  sidebarMutedForeground: p.dark3,
  sidebarControlSurface: normalBg,
  sidebarRowHover: bg("CursorLine"),
  sidebarRowActive: bg("PmenuSel"),
  sidebarRowSelected: bg("Visual"),
  sidebarBorder: fg("WinSeparator"),
  terminalBackground: normalBg,
  terminalForeground: normalFg,
  terminalCursor: normalFg,
  terminalSelection: bg("Visual"),
  terminalScrollbar: fg("LineNr"),
  terminalScrollbarHover: p.dark3,
};

// ---- CSS tokens ------------------------------------------------------------

const lineNumbers = Array.from({ length: MAX_LINE_NUMBERS }, (_, i) => i + 1).join("\\A ");

const tokens = {
  "--tn-font": FONT,
  "--tn-bg": normalBg,
  "--tn-fg": normalFg,
  "--tn-fg-dark": p.fg_dark,
  "--tn-black": p.black,
  "--tn-dark3": p.dark3,
  "--tn-blue": p.blue,
  "--tn-green": p.green,
  "--tn-magenta": p.magenta,
  "--tn-red": p.red,
  "--tn-search-bg": bg("Search"),
  "--tn-incsearch-bg": bg("IncSearch"),
  "--tn-float-bg": bg("NormalFloat"),
  "--tn-float-border": fg("FloatBorder"),
  "--tn-prompt-border": fg("TelescopePromptBorder"),
  "--tn-statusline-bg": bg("StatusLine"),
  "--tn-statusline-fg": fg("StatusLine"),
  "--tn-separator": fg("WinSeparator"),
  "--tn-gutter-fg": p.fg_gutter,
  "--tn-linenr": fg("LineNr"),
  "--tn-cursor-linenr": fg("CursorLineNr"),
  "--tn-colorcolumn": bg("ColorColumn"),
  "--tn-visual-bg": bg("Visual"),
  "--tn-git-add": p["git.add"],
  "--tn-git-change": p["git.change"],
  "--tn-git-delete": p["git.delete"],
  "--tn-md-code-bg": bg("@markup.raw.markdown_inline"),
  "--tn-md-code-fg": fg("@markup.raw.markdown_inline"),
  "--tn-md-link": fg("@markup.link"),
  "--tn-md-list": fg("@markup.list.markdown"),
  "--tn-h1": fg("@markup.heading.1.markdown"),
  "--tn-h2": fg("@markup.heading.2.markdown"),
  "--tn-h3": fg("@markup.heading.3.markdown"),
  "--tn-h4": fg("@markup.heading.4.markdown"),
  "--tn-h5": fg("@markup.heading.5.markdown"),
  "--tn-h6": fg("@markup.heading.6.markdown"),
  "--tn-line-numbers": `"${lineNumbers}"`,
};
const tokenBlock = `:root {\n${Object.entries(tokens).map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}\n`;

// ---- Syntax ------------------------------------------------------------------
//
// T3 Code highlights code with @pierre/highlights, using Zed-style role names.
// Each role maps to the nvim treesitter group that colors the same thing.
// The first group in a list that has an fg wins.

const SYNTAX_ROLES = {
  attribute: ["@tag.attribute"],
  "attribute.jsx": ["@tag.attribute"],
  boolean: ["@boolean"],
  comment: ["@comment"],
  "comment.doc": ["@comment.documentation", "@comment"],
  constant: ["@constant"],
  "constant.builtin": ["@constant.builtin"],
  constructor: ["@constructor"],
  "diff.minus": ["diffRemoved"],
  "diff.plus": ["diffAdded"],
  embedded: ["Normal"],
  emphasis: ["@markup.italic"],
  "emphasis.strong": ["@markup.strong"],
  enum: ["@type"],
  function: ["@function"],
  "function.definition": ["@function"],
  "function.method": ["@function.method"],
  hint: ["DiagnosticHint"],
  keyword: ["@keyword"],
  "keyword.control": ["@keyword.conditional"],
  "keyword.declaration": ["@keyword.function"],
  "keyword.import": ["@keyword.import"],
  "keyword.jsdoc": ["@keyword"],
  "keyword.operator": ["@keyword.operator"],
  label: ["@label"],
  link_text: ["@markup.link"],
  link_uri: ["@markup.link.url", "@markup.link"],
  namespace: ["@module"],
  number: ["@number"],
  operator: ["@operator"],
  predictive: ["NonText"],
  preproc: ["@keyword.directive"],
  primary: ["Normal"],
  property: ["@property"],
  "property.json_key": ["@property"],
  punctuation: ["@punctuation.delimiter"],
  "punctuation.bracket": ["@punctuation.bracket"],
  "punctuation.bracket.html": ["@tag.delimiter"],
  "punctuation.bracket.jsx": ["@tag.delimiter.tsx"],
  "punctuation.delimiter": ["@punctuation.delimiter"],
  "punctuation.delimiter.html": ["@tag.delimiter"],
  "punctuation.delimiter.jsx": ["@tag.delimiter.tsx"],
  "punctuation.list_marker": ["@markup.list.markdown"],
  "punctuation.markup": ["@punctuation.special.markdown"],
  "punctuation.special": ["@punctuation.special"],
  selector: ["@tag"],
  "selector.class": ["@type"],
  "selector.id": ["@constant"],
  "selector.pseudo": ["@attribute"],
  string: ["@string"],
  "string.escape": ["@string.escape"],
  "string.regex": ["@string.regexp"],
  "string.special": ["@string.special"],
  "string.special.symbol": ["@string.special.symbol"],
  tag: ["@tag"],
  "tag.component.jsx": ["@constructor.tsx"],
  "tag.doctype": ["@keyword.directive"],
  "tag.jsx": ["@tag.tsx"],
  "text.jsx": ["Normal"],
  "text.literal": ["@markup.raw"],
  title: ["@markup.heading"],
  type: ["@type"],
  "type.builtin": ["@type.builtin"],
  "type.class": ["@type"],
  "type.jsdoc": ["@type"],
  variable: ["@variable"],
  "variable.jsdoc": ["@variable.parameter"],
  "variable.parameter": ["@variable.parameter"],
  "variable.special": ["@variable.builtin"],
  variant: ["@constant"],
  foreground: ["Normal"],
};

function styleOf(groupNames) {
  const withFg = groupNames.map(g).find((x) => x.fg);
  const first = g(groupNames[0]);
  const style = {};
  if (withFg) style.color = withFg.fg;
  if (first.italic) style.font_style = "italic";
  if (first.bold) style.font_weight = 700;
  return style;
}

const syntax = Object.fromEntries(
  Object.entries(SYNTAX_ROLES)
    .map(([role, groups]) => [role, styleOf(groups)])
    .filter(([, style]) => Object.keys(style).length > 0),
);

// Published themes cannot carry `syntax`, so T3 renders chat code blocks with
// its default pierre-dark palette and writes each token's color inline. These
// rules swap each pierre-dark color for the tokyonight group of the role that
// uses it most. Where pierre gives several roles one color, they share one
// tokyonight color here (variables and properties both become @variable).
// Colors are from T3 Code 0.1.16's pierre-dark highlights palette.
const PIERRE_DARK = {
  "#737373": "@comment",
  "#5ecc71": "@string",
  "#61d5c0": "@string.escape",
  "#64d1db": "@string.regexp",
  "#ffd452": "@constant",
  "#68cdf2": "@number",
  "#ff678d": "@keyword.conditional",
  "#08c0ef": "@operator",
  "#9d6afb": "@function",
  "#d568ea": "@type",
  "#ffa359": "@variable",
  "#a3a3a3": "@variable.parameter",
  "#ffab16": "@variable.builtin",
  "#ff855e": "@tag.tsx",
  "#60d199": "@tag.attribute",
  "#636363": "@punctuation.bracket",
  "#69b1ff": "@attribute",
  "#fafafa": "Normal",
  "#009fff": "@markup.link",
  "#07c480": "diffAdded",
  "#ff2e3f": "diffRemoved",
  "#ffca00": "diffChanged",
};

function rgb(hex) {
  const [r, gg, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${r}, ${gg}, ${b})`;
}

const remap = Object.entries(PIERRE_DARK)
  .map(([hex, group]) => {
    const s = styleOf([group]);
    // Token spans carry `color:#hex` from rendered HTML, or `color: rgb(...)`
    // when React sets the style while a message streams.
    const sel = [`[style*="color:${hex}"]`, `[style*="color: ${rgb(hex)}"]`]
      .map((a) => `.chat-markdown-shiki span${a}`)
      .join(",\n");
    const decls = [
      `color: ${s.color} !important;`,
      s.font_style === "italic" ? "font-style: italic !important;" : null,
      s.font_weight ? `font-weight: ${s.font_weight} !important;` : null,
    ].filter(Boolean);
    return `${sel} {\n  ${decls.join("\n  ")}\n}`;
  })
  .join("\n");

// ---- Assemble -----------------------------------------------------------------

const css = [
  `/* Generated by build.mjs from ${data.source}. Edit src/theme.css. */`,
  tokenBlock,
  readFileSync(new URL("src/theme.css", here), "utf8").trim(),
  "\n/* ---- Generated: pierre-dark -> tokyonight token colors ---- */\n",
  remap,
  "",
].join("\n");

if (css.length > 100_000) throw new Error(`theme CSS is ${css.length} characters; T3 allows 100000`);

const base = {
  name: "Tokyonight Moon",
  appearance: "dark",
  canvas: colors.canvas,
  accent: colors.accent,
  colors,
  css,
};

mkdirSync(new URL("dist/", here), { recursive: true });
writeFileSync(new URL("dist/tokyonight-moon.theme.json", here), JSON.stringify(base, null, 2) + "\n");
writeFileSync(
  new URL("dist/tokyonight-moon-nvim.t3theme.json", here),
  JSON.stringify(
    { version: 1, id: "tokyonight-moon-nvim", ...base, name: "Tokyonight Moon (nvim syntax)", syntax: { dark: syntax } },
    null,
    2,
  ) + "\n",
);

console.log(`css: ${css.length} chars, ${Object.keys(syntax).length} syntax roles`);
