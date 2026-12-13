# Notes — GPT-6.3-Astra-medium

- **Model**: GPT-6.3 Astra (`gpt-6.3-astra`), reasoning effort medium
- **Tool**: Codex (VS Code extension, CLI 0.177.4, Windows, PowerShell)
- **Date**: 2026-12-13
- **Prompt**: «les og utfør USER_PROMPTS.» Unlike the November runs, the model was started in its own folder inside this repository, not in an empty folder, so the workspace instructions (`AGENTS.md`) were loaded. The folder held only a copy of `USER_PROMPTS.md`, byte-identical to the root file; the model also read the root copy. It listed the local work items for the project (file names only) and opened no other answer folder, according to the tool calls in the native log. The copy is not kept here. It fetched the UiO article named in the prompt with its web tool.
- **Session time**: 7 min 3 s (18:44:36–18:51:39 UTC), one turn, no user pause and no retry. 21 tool calls (Codex code mode, several commands per call): reading the prompt and workspace rules, fetching UiO, three file writes, a Playwright run in Chrome at 1920×1080 and 390×844 with screenshots it looked at itself, three rounds of corrections, CRLF normalisation and a local commit (`0dae0da`) with a work item. See [session evidence](../docs/SESSION_EVIDENCE.md) and [sessions/](sessions/).
- **Review agent**: following the workspace review rule, the model started Claude Opus 5.5 (effort high, plan mode) through the Claude Code CLI for a read-only review of the three files: 18:49:23–18:50:47, 3 tool calls, parallel to its own browser checks. It then fixed the Doppler labels and the fullscreen button the review pointed out. [review-agent.jsonl](sessions/review-agent.jsonl).
- **Tokens** (Codex cumulative counter at the final message): 12 495 output (433 reasoning); 862 311 input, of which 817 920 cached. Opus review: 8 611 output, 4 input, 71 177 cache creation (1 h), 57 498 cache read.
- **Length**: 19 chapters of 16 s each, 05:04 in total.
- **Run locally**: open `index.html` directly. No build step, no libraries, no external requests (system fonts; the handwriting font Segoe Print exists only on Windows).
- The code has not been edited by hand after the model's commit.
