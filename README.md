# DSA Studio

[![check](https://github.com/AR6420/dsa-studio/actions/workflows/check.yml/badge.svg)](https://github.com/AR6420/dsa-studio/actions/workflows/check.yml)

**Try it online: https://ar6420.github.io/dsa-studio/**

DSA Studio is an offline course in data structures and algorithms. It covers 89 topics over a 21-day plan.

Each topic has:
- a lesson;
- step-by-step interactive visualizers with your own inputs, presets, random inputs and data-structure playgrounds;
- synced pseudocode;
- code in Python, Java and C++;
- a complexity table;
- a quiz;
- curated practice problems;
- your own notes;
- spaced-repetition review: finished topics come back as quick questions after 1, 3, 7, 21 and 45 days.

![Topic overview: cheat card with idea, recipe, when to use, cost and pitfalls](docs/overview.png)

![Dijkstra visualizer mid-run, with synced pseudocode, variables and a colour legend](docs/visualizer.png)

## Topic tabs

| Tab | What it gives you |
|---|---|
| **⚡ Overview** | The default tab: a one-screen cheat card and the visualizer. The card has the idea, an analogy, the recipe, when to use it, the cost and pitfalls. |
| **📖 Learn** | A 2-minute walkthrough in short cards, written for complete beginners. Use ← → to move between cards. |
| **‹/› Code · ✓ Quiz · 🏋 Practice · 📝 Notes** | Code, the quiz, practice problems and your notes. |
| **🔬 Deep dive** | The full reference: proofs, edge cases, variants and interview tips. |

## Use it

**Online:** https://ar6420.github.io/dsa-studio/

**Offline:** download or clone this repo and double-click `index.html`. It runs in any modern browser with no install, server or internet. Internet is only needed for the practice-problem links.

Your progress is saved in the browser's localStorage: done topics, quiz scores, notes and solved problems. Use **Backup / Restore** in the sidebar to move it between browsers or machines.

Visualizer keys:
- `Space`: play / pause.
- `←` / `→`: step back / forward.
- `Enter` in an input field: run.

## Structure

```
index.html            app shell
css/app.css           styles (dark/light)
js/core.js            topic registry, input parsing, helpers (no DOM)
js/curriculum.js      chapters, topic order, 21-day plan
js/app.js             router, pages, visualizer player, view renderers, quiz
content/<unit>.js     topic content (lesson, viz, code, quiz, problems)
tools/check.js        validator: node tools/check.js --all
tools/compile.js      compiles and runs every Java / C++ snippet (CI runs both)
AUTHORING.md          content contract (how to add / edit topics)
```

## Add a topic

1. Add the topic to `js/curriculum.js`: the chapter, the unit file and a day in the plan.
2. Write it in `content/<unit>.js` following `AUTHORING.md`.
3. Run `node tools/check.js <unit>`.

## License

MIT. See [LICENSE](LICENSE). Contributions are welcome: fix a topic, add one or improve a visualizer, and run `node tools/check.js --all` before opening a pull request.
