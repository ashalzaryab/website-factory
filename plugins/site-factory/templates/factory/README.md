# factory/

Your own factory data. It belongs to you, not to the plugin.

## What is here
- `LEDGER.md`: one entry per site you have built. Every new site is checked against it so no two sites look alike.
- `approved-sites.md`: the sites you approved as the standard for their category.
- `LESSONS.md`: your own lessons, in your words.
- `lessons/`: lessons folded in by the retro skill, one file per reference file they belong to.
- `prompts/`: reusable prompts, one file per kind.

## Rules
- Plugin updates never touch this folder.
- The factory guard keeps site sessions from editing it. Folding new entries and lessons in happens from the workspace root with `/site-factory:retro fold <site>`.
- Setup makes this folder a git repo so its history is kept. Back it up like any repo; a private remote is fine.
