#!/usr/bin/env node
'use strict';
// Records each session's caveman mode for the status bar badge, for setups that
// only have the caveman skill. Claude Code runs it as a UserPromptSubmit hook.
//
// Optional: also register it on SessionStart with --start=<mode> if you activate
// caveman yourself at startup. It never activates caveman, it only records it.
// Prompts are only matched against the commands below, never stored.

const fs   = require('fs');
const os   = require('os');
const path = require('path');

const DIR = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');

const LEVELS = ['lite', 'full', 'ultra', 'wenyan', 'wenyan-lite', 'wenyan-full', 'wenyan-ultra'];
const OFF    = ['off', 'stop', 'disable'];

// Newer caveman versions replaced the levels with three skills
function toSkill(level) {
  if (level === 'ultra') return 'ultracave';
  return level.startsWith('wenyan') ? 'megacave' : 'caveman';
}

function resolveLevel(arg, hasSkills) {
  if (OFF.includes(arg)) return 'off';
  const level = arg || 'full';
  if (!LEVELS.includes(level)) return null;
  return hasSkills ? toSkill(level) : level;
}

// Returns the new mode, or null when the prompt does not change it
function modeFromPrompt(raw, hasSkills) {
  const p = String(raw || '').trim().toLowerCase().replace(/\s+/g, ' ');

  const cmd = /^\/(caveman|ultracave|megacave)(?: (\S+))?(?: |$)/.exec(p);
  if (cmd) {
    if (cmd[1] === 'caveman') return resolveLevel(cmd[2], hasSkills);
    if (cmd[2] === 'status') return null;
    return OFF.includes(cmd[2]) ? 'off' : cmd[1];
  }
  if (p.startsWith('/')) return null;

  const text = p.replace(/(["`]).*?\1/g, ' ');   // ignore quoted mentions
  if (/^(please )?(stop|disable|deactivate|exit|quit|arr[eê]te|stoppe|d[ée]sactive) (the |le )?caveman\b/.test(text) ||
      /^caveman (mode )?off\b/.test(text) ||
      /^(back to )?normal mode\b/.test(text)) return 'off';

  const on = /^(?:(?:use|activate|enable|utilise|active) (?:the |le )?caveman|talk like (?:a )?caveman|caveman mode)(?: mode)?(?: ([a-z-]+))?[.! ]*$/.exec(text);
  return on ? resolveLevel(on[1], hasSkills) : null;
}

function main() {
  const input = JSON.parse(fs.readFileSync(0, 'utf8'));
  const id    = String(input.session_id || '');
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) return;

  const start = (process.argv.find(a => a.startsWith('--start=')) || '').slice(8);
  const mode  = input.hook_event_name === 'SessionStart'
    ? start
    : modeFromPrompt(input.prompt, fs.existsSync(path.join(DIR, 'skills', 'ultracave')));
  if (!mode) return;

  const dir = path.join(DIR, '.caveman-sessions');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${id}.mode`), mode);
}

// A hook must never get in the way of a prompt
if (require.main === module) { try { main(); } catch {} }

module.exports = { modeFromPrompt };
