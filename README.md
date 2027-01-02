# Vasir benchmarks

The benchmark page for the skills in [vasir](https://github.com/erikhazzard/vasir): each skill beside its measured effect, from the same model doing the same task without the skill and with it.

**Read it at https://erikhazzard.github.io/vasir-benchmarks/**

This repository is that page's files and nothing else. It is generated. Each publish replaces the whole branch with one commit, so do not build on it or send changes here.

| Path | What it is |
| --- | --- |
| `index.html`, `assets/` | The page. |
| `data/` | For each measured skill: the tasks, their checklists, every model's answers without the skill and with it, and what each run cost. |
| `files/` | For each skill: the full `SKILL.md` and all runtime reference and supporting files. |
| `looks/` | For a skill judged by what it builds: the built pages and screenshots of them. A build is as the agent left it, without hidden folders. |

In the saved answers, the temporary folder of the machine that ran them is written `/tmp/`. Nothing else in an answer is changed.

The fonts under `assets/fonts/` are under the SIL Open Font License. Each license is beside its font.
