-- Dump the tokyonight colors nvim actually uses into src/tokyonight-moon.json.
--
-- Run from the repo root:
--   nvim --headless -u NONE -c "luafile scripts/dump-tokyonight.lua" -c "qa!"
--
-- It loads the installed folke/tokyonight.nvim with no setup() call, the same
-- way ~/.config/nvim does, so the style is the default ("moon"). Groups are
-- read back with nvim_get_hl(link = false), so links such as @boolean ->
-- Boolean -> Constant resolve to the final colors nvim draws.

local plugin = vim.fn.stdpath("data") .. "/lazy/tokyonight.nvim"
vim.opt.rtp:prepend(plugin)
vim.o.termguicolors = true
vim.cmd.colorscheme("tokyonight")

local palette = require("tokyonight.colors").setup()

local groups = {
  -- Editor UI
  "Normal", "NormalFloat", "FloatBorder", "FloatTitle", "LineNr", "CursorLineNr",
  "CursorLine", "SignColumn", "ColorColumn", "StatusLine", "StatusLineNC",
  "WinSeparator", "Visual", "Search", "IncSearch", "Pmenu", "PmenuSel",
  "ModeMsg", "MsgArea", "Directory", "Title", "NonText", "DiagnosticHint",
  "DiffAdd", "DiffChange", "DiffDelete", "DiffText",
  "diffAdded", "diffRemoved", "diffChanged",
  "TelescopeBorder", "TelescopePromptBorder", "TelescopePromptTitle",
  -- Syntax
  "@comment", "@comment.documentation", "@string", "@string.documentation",
  "@string.escape", "@string.regexp", "@string.special", "@string.special.symbol",
  "@character", "@number", "@boolean", "@constant", "@constant.builtin",
  "@keyword", "@keyword.conditional", "@keyword.function", "@keyword.import",
  "@keyword.operator", "@keyword.directive", "@operator",
  "@function", "@function.method", "@function.builtin",
  "@type", "@type.builtin", "@constructor", "@constructor.tsx",
  "@variable", "@variable.parameter", "@variable.builtin", "@variable.member",
  "@property", "@attribute", "@label", "@module",
  "@punctuation.bracket", "@punctuation.delimiter", "@punctuation.special",
  "@tag", "@tag.tsx", "@tag.attribute", "@tag.delimiter", "@tag.delimiter.tsx",
  -- Markdown
  "@markup.heading", "@markup.italic", "@markup.strong", "@markup.link",
  "@markup.link.url", "@markup.raw", "@markup.raw.markdown_inline",
  "@markup.list.markdown", "@punctuation.special.markdown", "@markup.quote",
  "@markup.heading.1.markdown", "@markup.heading.2.markdown",
  "@markup.heading.3.markdown", "@markup.heading.4.markdown",
  "@markup.heading.5.markdown", "@markup.heading.6.markdown",
}

local function hex(n)
  return n and string.format("#%06x", n) or nil
end

local out_groups = {}
for _, name in ipairs(groups) do
  local hl = vim.api.nvim_get_hl(0, { name = name, link = false })
  local entry = {
    fg = hex(hl.fg),
    bg = hex(hl.bg),
    italic = hl.italic or nil,
    bold = hl.bold or nil,
    underline = hl.underline or nil,
  }
  out_groups[name] = next(entry) and entry or vim.empty_dict()
end

local flat = {}
for k, v in pairs(palette) do
  if type(v) == "string" and v:match("^#") then
    flat[k] = v:lower()
  elseif type(v) == "table" then
    for k2, v2 in pairs(v) do
      if type(v2) == "string" and v2:match("^#") then
        flat[k .. "." .. k2] = v2:lower()
      end
    end
  end
end

local commit = vim.fn.system({ "git", "-C", plugin, "rev-parse", "--short", "HEAD" }):gsub("%s+$", "")

local data = {
  source = "folke/tokyonight.nvim @ " .. commit .. ", style " .. vim.g.colors_name,
  palette = flat,
  groups = out_groups,
}

local path = vim.fn.getcwd() .. "/src/tokyonight-moon.json"
local f = assert(io.open(path, "w"))
f:write(vim.json.encode(data))
f:close()
print("wrote " .. path)
