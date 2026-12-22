# Notes — Sonnet-5.6-medium-with-codex-review

- **Model**: Claude Sonnet 5.6 (`claude-sonnet-5-6`), reasoning effort medium
- **Tool**: Claude Code (Windows)
- **Date**: 2026-12-22
- **Folder**: called `Sonnet-5.6-medium` until later the same day. That name now holds a [second run without a review](../Sonnet-5.6-medium/NOTES.md).
- **Prompt**: started in its own folder inside this repository, which held only a copy of `USER_PROMPTS.md` (byte-identical to the root file), and told to read and run it without looking at other folders. The workspace instructions for the machine were loaded. The log shows no reading of the other answers. It fetched the UiO article with curl.
- **Session time**: 15 min 57 s (08:27:19–08:43:16 UTC), no user pause, 42 tool calls. This includes 2 min 44 s waiting for a review it started itself, as the workspace instructions ask for. See [session evidence](../docs/SESSION_EVIDENCE.md) and [sessions/](sessions/).
- **Review**: Codex (GPT-6.3 Astra, medium, read-only) reported 14 findings on the first version (`04c658e`); Sonnet fixed them in `03ff0d6` before reporting done. The fixes were not reviewed again.
- **Tokens** (last usage per unique message ID): 90 505 output; 52 plain input + 225 917 cache creation + 4 174 326 cache read. The Codex review is separate: 4 160 output and 455 187 input, of which 382 353 cached.
- **API list price**: $2.23 (Sonnet 5.6 at $2 / $0.10 / $4 / $10, one-hour cache, read 2026-12-22). The review would add $0.90 and is not included.
- **Length**: 20 chapters, 10:38 in total.
- **Run locally**: open `index.html` directly. No build step, libraries or external requests. The spheres need WebGL2. `?scene=17&at=30` opens paused at a moment.
- The code has not been edited by hand.

## What Codex found and what Sonnet changed

Codex read the source and ran numerical checks, but did not open the page in a browser. The fixes are in `03ff0d6`.

| # | Severity | Finding | Fix |
|---|---|---|---|
| 1 | High | The "best guess" solved only x and y, although the formula shown includes the clock error b | Solves x, y and b, and corrects the circles in the lens for b |
| 2 | High | The narration said the satellites hear the Doppler shift; the receiver measures it | Narration rewritten |
| 3 | High | Chapter jumps while paused kept showing the previous chapter | Paused jumps go past the page turn |
| 4 | Medium | Sent and received waves oscillated equally fast; only the wavelength differed | Same speed, different frequency; the satellite keeps moving |
| 5 | Medium | The velocity drawing ignored the clock drift in its own equation | Narration says the drawing is flat and the clock already corrected |
| 6 | Medium | 11 km per day was called a position error; it is a range error | Narration rewritten |
| 7 | Medium | Geometry behind the Earth vanished at once when the Earth faded in | It fades with the Earth |
| 8 | Medium | The direct signal came back while the building still blocked it | The satellite counts as lost until the line of sight is clear |
| 9 | Medium | Invalid URL values could stop the page from starting | Values are validated |
| 10 | Medium | The car jumped 605 pixels back between jamming and spoofing | One continuous drive |
| 11 | Low | Group fades were overridden by the drawing helpers | Opacity is multiplied |
| 12 | Low | Holding Space or F toggled repeatedly | Repeated key events are ignored; Space works on focused buttons |
| 13 | Low | The clock stopped at 10:37 of 10:38 | Plays to the end |
| 14 | Low | The screenshot script could miss JavaScript errors | Reports them and waits for the page to be ready |
