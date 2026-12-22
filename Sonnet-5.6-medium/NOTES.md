# Notes — Sonnet-5.6-medium

- **Model**: Claude Sonnet 5.6 (`claude-sonnet-5-6`), reasoning effort medium
- **Tool**: Claude Code (Windows)
- **Date**: 2026-12-22, the second Sonnet 5.6 run used here. The [first one](../Sonnet-5.6-medium-with-codex-review/NOTES.md) had a Codex review.
- **Prompt**: started in a folder outside this repository that held only a copy of `USER_PROMPTS.md` (byte-identical to the root file), with the same request as the first run: read and run it without looking at other folders. The machine's global instructions were loaded, but not the workspace instructions. The files were moved here afterwards.
- **Session time**: 7 min 38 s (10:04:23–10:12:00 UTC), one turn, no user pause, 39 tool calls. See [session evidence](../docs/SESSION_EVIDENCE.md) and [sessions/](sessions/).
- **Review**: none. The log shows no Codex or other review. Sonnet said it skipped the review the global instructions ask for because it had been told to keep to its folder.
- **Subagent**: one Haiku 5.5 agent fetched the UiO article after the code was written. No file changed after it answered.
- **Tokens** (last usage per unique message ID): 59 596 output; 22 plain input + 153 452 cache creation + 1 251 028 cache read. The subagent is separate: 4 361 output, 4 plain input, 19 947 cache creation and 3 720 cache read.
- **API list price**: $1.34 (Sonnet 5.6 at $2 / $0.10 / $4 / $10, one-hour cache, read 2026-12-22), including half a cent for the subagent.
- **Length**: 20 chapters, 14:00 in total.
- **Run locally**: open `index.html` directly. No build step, libraries or external requests. The spheres need WebGL2. `?t=252` opens paused at that second.
- The code has not been edited by hand.

## Known faults

Checked by Claude Opus 5.6 against the 14 findings from the first run, in the code and in Chrome. This is not an independent review.

- **Same fault**: the narration says the satellite "hears" the Doppler shift; a chapter jump while paused can show an empty sheet with only the chapter name; holding Space toggles playback; the clock stops at 13:59 of 14:00.
- **Partly**: the ghost position is solved without a clock error, and the film does not say so; the two Doppler waves have different frequencies but also different speeds; the velocity drawing ignores clock drift without saying so; in the echo chapter the direct signal is drawn through the high-rise for about two seconds before it is cut.
- **Not in the first run's list**: the two Doppler formulas have opposite signs, and the detour in the echo chapter is scaled to 30 per cent in the calculation without the film saying so.
