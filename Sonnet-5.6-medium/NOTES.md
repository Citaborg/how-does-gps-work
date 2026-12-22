# Notes — Sonnet-5.6-medium

- **Model**: Claude Sonnet 5.6 (`claude-sonnet-5-6`), reasoning effort medium
- **Tool**: Claude Code (Windows)
- **Date**: 2026-12-22
- **Prompt**: started in its own folder inside this repository, which held only a copy of `USER_PROMPTS.md` (byte-identical to the root file), and told to read and run it without looking at other folders. The workspace instructions for the machine were loaded. The log shows no reading of the other answers. It fetched the UiO article with curl.
- **Session time**: 15 min 57 s (08:27:19–08:43:16 UTC), no user pause, 42 tool calls. This includes 2 min 44 s waiting for a review it started itself, as the workspace instructions ask for. See [session evidence](../docs/SESSION_EVIDENCE.md) and [sessions/](sessions/).
- **Review**: Codex (GPT-6.3 Astra, medium, read-only) reported 14 findings on the first version (`04c658e`); Sonnet fixed them in `03ff0d6` before reporting done. The fixes were not reviewed again.
- **Tokens** (last usage per unique message ID): 90 505 output; 52 plain input + 225 917 cache creation + 4 174 326 cache read. The Codex review is separate: 4 160 output and 455 187 input, of which 382 353 cached.
- **API list price**: $2.23 (Sonnet 5.6 at $2 / $0.10 / $4 / $10, one-hour cache, read 2026-12-22). The review would add $0.90 and is not included.
- **Length**: 20 chapters, 10:38 in total.
- **Run locally**: open `index.html` directly. No build step, libraries or external requests. The spheres need WebGL2. `?scene=17&at=30` opens paused at a moment.
- The code has not been edited by hand.
