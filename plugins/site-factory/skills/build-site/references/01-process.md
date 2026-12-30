## 1. Process: how to think while building

Working habits for every build. They matter more than any component.

**Fresh components first, the catalog as fallback.** Follow SKILL.md rule 5 and fresh-components.md: at least 12 registry or catalog components, at least 6 interactive, at least half found fresh for this site. Hand-write only the glue and content-specific pieces.

**Write pass/fail criteria before generating.** Before each task, write 3-6 concrete checks (compiles clean, renders in both themes, measures equal heights, no invented data, nothing unrelated touched). Generate the simplest thing that could pass, then check against an EXTERNAL signal first: the compiler, a screenshot, a DOM measurement. Your own judgment comes second. Cap revision loops at 3 passes; if you are oscillating, change strategy instead of iterating.

**Measure, never eyeball.** "Same size" means `getBoundingClientRect().height` returns the same number for both elements, verified in the running browser. When an owner says two containers should match, the deliverable is a measurement like `[294, 294]`, not a screenshot that looks close. The same applies to centering (compare element centers numerically) and to clipping (compare child extents against container edges).

**Equalize structurally, not by stretching.** When two cards must be the same height, the wrong move is `items-stretch`, which silently grows the smaller one (owners notice immediately). The right move: identify which card is the size reference, keep it natural, and make the other card MIRROR its internal spacing (same padding, same header line, same content-area height, same caption line). Structural mirroring survives content changes; magic pixel numbers do not.

**Do geometry with math, verify empirically.** For anything that rotates, orbits, or animates through positions, the worst case is not the current frame. Compute the maximum extent (radius + node size + label offset, times scale), then SAMPLE the running page several times a few seconds apart and take the min/max spare margins. A widget that fits in one screenshot can clip two seconds later. When an owner asks for "bigger" and scale is exhausted, look for a different lever: shrinking an internal radius makes icons bigger at the same footprint; shaving internal padding buys slot height without changing the card.

**When the owner says revert, revert first.** Do not defend the change or improve it in place. Restore the state they liked (git history is the source: `git show <commit>:<path>` recovers any earlier version or binary asset), then re-apply only the part they actually asked for. Keeping every step as a small commit is what makes this cheap.

**Fix the class, not the instance.** A misspelled name, a hardcoded color, an overflowing label: assume it recurs. Grep for every occurrence before fixing one. When the owner corrects one card's time format, sweep all cards for format consistency.

**Evidence before action.** Before swapping a component for performance or compatibility reasons, probe the actual constraint (`canvas.getContext('webgl')` returns null: now you KNOW, and the decision writes itself). Before claiming a fix worked, screenshot the exact state. Before deleting anything, grep for references.

**Minimal diffs, no drive-by changes.** Touch only what the task names. When a shared component needs a new behavior, add an optional prop with the old default so every other consumer renders identically. Never restyle, rename, or "improve" adjacent code.

**Report honestly.** State what was verified with what command, what remains unverified (hover feel, GPU rendering, touch behavior), and the single most likely thing to be wrong with how to check it. An owner who cannot read diffs depends entirely on this honesty.
