# Notes — Opus-5.6-medium

- **Model**: Claude Opus 5.6 (`claude-opus-5-6`), reasoning effort medium
- **Tool**: Claude Code (Windows)
- **Date**: 2026-12-22
- **Prompt**: started in its own folder inside this repository, which held only a copy of `USER_PROMPTS.md` (byte-identical to the root file), and told to read and run it without looking at other folders. The workspace instructions for the machine were loaded. The log shows no reading of the other answers. It fetched the UiO article with curl.
- **Session time**: 13 min 21 s (08:25:49–08:39:10 UTC), one turn, no user pause, 18 tool calls. It looked at still frames from every part in Edge and fixed what it found in three rounds. See [session evidence](../docs/SESSION_EVIDENCE.md) and [sessions/](sessions/).
- **Tokens** (last usage per unique message ID): 87 529 output; 20 plain input + 187 617 cache creation + 1 101 446 cache read. No subagents.
- **API list price**: $3.47 (Opus 5.6 at $4 / $0.20 / $8 / $20, one-hour cache, read 2026-12-22).
- **Length**: 16 chapters, 09:16 in total.
- **Run locally**: open `index.html` directly. No build step, libraries or external requests; Caveat and Alegreya are bundled. The spheres need WebGL. `#t=300` opens paused at a time in seconds.
- The code has not been edited by hand.
