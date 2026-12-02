# blendsmith

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mirajanecasca/blendsmith/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mirajanecasca/blendsmith/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

BLENDSMITH is an original word game about inventing words: every new word is forged from two old ones. Each of the 8 commissions gives you a definition and two ingredient words — forge the blend they melt into. Guess the portmanteau in up to 3 tries: green tiles are the right letter in the right place, amber means the letter is in the word but misplaced, grey means it is not in the word at all. A first-try forge scores 100 points, a second 70, a third 40, and a streak of first-try forges pays a bonus. The reveal shows the recipe — which slice of each ingredient survived — and the final screen ranks you from Curious Apprentice to Master Wordsmith. Type on your keyboard or tap the on-screen keys; sounds are synthesized live with the Web Audio API. No libraries, no network requests, no install — plain static files under `game/`.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Or open `game/index.html` from any static server — the game is plain static files under `game/` and plays offline.

## Shots

`shots.json` lists the four staged screenshots (seed 1, real renders of the game's own code): the title screen with the how-to-play panel, a round in progress with tile feedback, a forged word with its recipe, and the final score.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ewn6zy24&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
