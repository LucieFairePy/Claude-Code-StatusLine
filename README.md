# Claude Code Statusline

> A live, color-coded status bar for [Claude Code](https://claude.ai/code) on Windows — showing your active model, session usage, context window, and time until reset at a glance.

---

## What it looks like

![Claude Code Statusline preview](assets/preview.png)

The bar updates live with every message you send. When limits get critical:

```
  🤖 Claude Opus 4.7   │   ⚡ ##------ 28%   │   ⏳ reset 47m   │   [CAVEMAN]
  🧠 ####---- 48% (96k)   │   ⚠️  compact soon
```

---

## What each indicator means

| Indicator | Description |
|-----------|-------------|
| 🤖 **Model** | The Claude model currently active in your session |
| ⚡ **Session bar** | Remaining capacity in your 5-hour usage window |
| ⏳ **Reset countdown** | Time until your 5-hour window resets |
| 🪨 **Caveman badge** | Active [caveman](https://github.com/JuliusBrussee/caveman) mode, e.g. `[CAVEMAN]` or `[ULTRACAVE]`, and `[caveman off]` when inactive — hidden if caveman isn't set up |
| 🧠 **Context bar** | Remaining context window space, with token count |
| ⚠️ **Compact warning** | Appears when context is at least 50% full (configurable), shortly before auto-compact |
| 📅 **Weekly bar** | Appears only when your 7-day usage reaches 80% (configurable) |

**Bar colors:**
- 🟢 Green — more than 60% remaining
- 🟡 Yellow — 30–60% remaining
- 🔴 Red — less than 30% remaining

---

## Requirements

- Windows 10 or 11
- [Claude Code](https://claude.ai/code) installed
- PowerShell 5.1 (built into Windows — no extra installs needed)

---

## Quick Install / Uninstall

Open **PowerShell** and run:

```powershell
irm https://raw.githubusercontent.com/LucieFairePy/Claude-Code-StatusLine/main/setup.ps1 | iex
```

If [Node.js 18+](https://nodejs.org) is available, the interactive wizard launches automatically. Otherwise a simpler PowerShell menu is used — both produce the same result.

Choose **[1] Install**, walk through the steps, and restart Claude Code when done.

To reconfigure at any time, re-run and choose **[1] Install** again — your previous settings are pre-filled.

---

## Manual Install

1. Clone the repository:

   ```powershell
   git clone https://github.com/LucieFairePy/Claude-Code-StatusLine.git
   cd Claude-Code-StatusLine
   ```

2. Run the setup script:

   ```powershell
   .\setup.ps1
   ```

   If [Node.js 18+](https://nodejs.org) is available, the interactive wizard launches automatically. Otherwise a simpler PowerShell menu is used — both produce the same result.

3. Choose **[1] Install** and restart Claude Code.

---

## How it works

Claude Code supports a custom `statusLine` command in `~/.claude/settings.json`. When configured, Claude Code pipes a JSON payload to your command after every exchange — containing model info, token counts, rate limit stats, and timing data.

This project provides:

- **`statusline-wrapper.ps1`** — A self-contained PowerShell script that reads the JSON, formats your configured layout into colored lines, and prints them to stdout. No external dependencies — pure PowerShell 5.1.
- **`caveman-track.cjs`** — Optional hook that records the caveman mode, added only if you use the caveman skill.
- **`statusline-config.json`** — Your saved preferences (which indicators to show, their order, layout, bar width, thresholds, auto-compact). Generated during install.

The installer backs up `~/.claude/settings.json`, then patches it to register the wrapper and set auto-compact:

```json
{
  "statusLine": {
    "type": "command",
    "command": "powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File \"C:\\Users\\<you>\\.claude\\statusline-wrapper.ps1\""
  },
  "env": {
    "CLAUDE_AUTOCOMPACT_PCT_OVERRIDE": "55"
  }
}
```

---

## Customization

Re-run the setup script and choose **[1] Install** — the full wizard runs before anything is changed.

### Setup wizard (Node.js)

The wizard walks you through four steps, with a live preview that updates as you configure:

**Step 1 — Features**  
Toggle each indicator on or off with Space, confirm with Enter.

**Step 2 — Thresholds and auto-compact**  
Choose when the Weekly bar appears (always, or from 50–90% usage), whether context is compacted before 60%, and when the Compact warning appears (always, or from 40 / 50% used — up to 90% if you keep Claude Code's default auto-compact).

**Step 3 — Layout**  
Choose 1, 2, or 3 lines. For each line, pick features one at a time — **the order you pick is the order they display**. On the last line, **Done** adds whatever is left.

```
  Line 1 — first feature:
  ❯ 🤖  Model name
    ⚡  Session usage  (5h)
    ⏳  Reset countdown
    🧠  Context window
    ✓  Done — confirm line 1
```

**Step 4 — Bar width**  
Choose between 6, 8, 10, or 12 character wide progress bars.

### PowerShell fallback menu

When Node.js is not available, a keyboard-driven menu is shown instead. Features are the same:

- **[1]–[6]** and **[C]** toggle individual indicators
- **[7] / [8]** cycle visibility thresholds for Weekly and Compact
- **[9]** cycle bar width
- **[A]** toggle auto-compact before 60%
- **[L]** open the layout menu — choose number of lines, then pick features in display order for each line
- **[N]** preview and apply

Your choices are saved to `~/.claude/statusline-config.json` and pre-filled next time you reconfigure.

---

## Auto-compact before 60%

By default, the installer makes Claude Code compact the conversation at **55%** of the context window, so it happens before 60%. The status bar itself can't trigger compaction: this is done with Claude Code's own `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` setting.

- If you already set a value below 60, it is kept.
- To opt out, choose **Claude Code default** in the wizard, or toggle **[A]** in the PowerShell menu.
- Uninstalling removes the value the installer uses (`55`).
- A single very large message or tool result can still push context past 60% before compaction runs.
- Claude Code [only applies this setting](https://code.claude.com/docs/en/env-vars) in sessions that compact before the model's context limit, and measures it against the auto-compact window. If you set a smaller window (e.g. with `/autocompact`), compaction happens earlier.
- `DISABLE_AUTO_COMPACT=1` turns auto-compaction off entirely and takes precedence.

---

## Caveman integration

If you use [caveman](https://github.com/JuliusBrussee/caveman), its active mode can be shown in this status bar, so you don't have to choose between the two status lines. The badge is on by default and can be turned off in the setup.

| Badge | Meaning |
|-------|---------|
| `[CAVEMAN]` `[ULTRACAVE]` `[MEGACAVE]` | The active mode |
| `[CAVEMAN:LITE]` `[CAVEMAN:FULL]` `[CAVEMAN:ULTRA]` … | The active level, with older caveman versions |
| `[caveman off]` | Caveman is installed but inactive in this session |

It works with either caveman setup:

- **Skill only** (`npx skills add JuliusBrussee/caveman -g`): the installer detects `~/.claude/skills/caveman` and adds a small `UserPromptSubmit` hook, `caveman-track.cjs`, that notes the mode when you type `/caveman`, `/ultracave`, `/megacave`, `stop caveman` or `normal mode`. It doesn't store your prompts or activate caveman. Other phrasings may not be recognized.
- **Caveman's plugin or hooks**: they already record the mode, so nothing is added.

Installed caveman after the status bar? Re-run the setup and choose **[1] Install**. The skill-only setup needs the Node.js wizard; the PowerShell fallback menu doesn't add the hook. Uninstalling the status bar removes the hook.

If caveman's own status line is already configured, the installer asks before replacing it.

---

## Troubleshooting

**Status bar doesn't appear after install**
- Restart Claude Code completely (close and reopen).
- Check that `~/.claude/settings.json` contains a `statusLine` key.

**All bars show `--------`**
- Normal on the very first message. The bar populates once Claude Code sends its first JSON payload.

**PowerShell execution policy error**
- Run: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

---

## Uninstall

Re-run the setup script and choose **[2] Uninstall**:

```powershell
irm https://raw.githubusercontent.com/LucieFairePy/Claude-Code-StatusLine/main/setup.ps1 | iex
```

---

## License

MIT — see [LICENSE](LICENSE).
