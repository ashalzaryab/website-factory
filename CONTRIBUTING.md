# Contributing to Website Factory (the site-factory plugin)

Thank you for helping. site-factory is a set of Claude Code skills, reviewers, hooks and scripts that build one distinctive, honest website per business. Contributions are judged on one question: does the change make the sites it builds measurably better or safer, with evidence?

## Ways to contribute
- **Report a problem** with the bug template: what you ran, what happened, what you expected, and the output.
- **Propose a rule or lesson** with the feature template: the failure it prevents, how you measured it, and the reference file it belongs in.
- **Send a pull request** for a fix, a new check script, a new reference, or a sharper rule.

## Ground rules for changes
1. **Evidence, not opinion.** A new rule cites a measurement, a source link, or a reproducible failure. A new check script ships with a self-test, and is calibrated on a good page and run once on a known-bad page.
2. **Fix the class, not the instance.** If a bug can recur elsewhere, fix every occurrence and say which class it was.
3. **No contradictions.** Before adding a rule, search the skills for the same topic and merge or replace what is there. Two rules that disagree are a defect.
4. **Honesty rules are hard.** Nothing that invents metrics, testimonials, logos or reviews; example data is worded as an example.
5. **Writing style.** Plain words, short sentences, no em-dash characters anywhere, no hype.
6. **Pin versions.** Every library or tool named carries an exact version, checked against its current docs.
7. **Security.** No secrets in any file. Code taken from elsewhere keeps its licence notice, and only permissive licences are copied.

## Run the checks before a pull request
Clone the repository into your workspace folder (the folder that holds your sites), install the plugin from the clone, and set up the workspace:

```bash
git clone https://github.com/ashalzaryab/website-factory.git
claude plugin marketplace add ./website-factory
claude plugin install site-factory@site-factory
```

Then open Claude Code in the workspace folder and type `/site-factory:setup`. Your own data (ledger, approved sites, lessons, prompts) lives in the workspace's `factory/` folder, never in the clone, so nothing of yours ends up in a pull request. Start a trial site with `/site-factory:new-site <name>` to see a change work end to end.

Then, from the workspace folder:

```bash
node website-factory/plugins/site-factory/scripts/factory-guard.test.mjs
node website-factory/plugins/site-factory/scripts/push-gate.test.mjs
node website-factory/plugins/site-factory/scripts/banned-check.test.mjs
claude plugin validate website-factory/plugins/site-factory --strict
```

All must pass. CI installs the pinned tools and headless browser, runs every `*.test.mjs` under `plugins/` and an em-dash check on Node 22.19 (the floor) and 24 on every pull request and push to main; it does not run setup or `claude plugin validate`, so run those yourself.

## Pull requests
- One topic per pull request, with a description of what changed, why, and how you verified it (commands and output).
- Update CHANGELOG.md under "Unreleased".
- By contributing you agree your work is released under the project's MIT licence.

## Conduct
This project follows the [Code of Conduct](CODE_OF_CONDUCT.md).
