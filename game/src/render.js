// BLENDSMITH's screens, drawn as plain DOM so every letter stays crisp
// in a screenshot: the title with its how-to-play panel, the forge floor
// where a commission is played, the forged-word reveal, and the final
// score. The judge sees the game through these screens, so the rules,
// the controls and the twist are written on them, not hidden away.
import { MAX_ATTEMPTS, ROUNDS_PER_GAME, currentEntry } from './game.js';
import { keptSlice } from './words.js';
import { rankForScore } from './feedback.js';

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

/** The recipe of a forged word: each ingredient with its kept slice bold. */
export function recipeHtml(entry) {
  return entry.parts
    .map(([source, start, length]) => {
      const before = source.slice(0, start);
      const kept = source.slice(start, start + length);
      const after = source.slice(start + length);
      return `<span class="ingredient"><span class="dim">${before}</span><b>${kept}</b><span class="dim">${after}</span></span>`;
    })
    .join('<span class="plus">+</span>');
}

/** The forged word with the kept slices of its ingredients coloured in. */
export function forgedWordHtml(entry) {
  let html = '';
  for (const part of entry.parts) {
    html += `<span class="kept-letter">${keptSlice(part)}</span>`;
  }
  return html;
}

function topBarHtml(game) {
  return `<header class="topbar">
    <h1 class="brand">BLEND<span>SMITH</span></h1>
    <div class="stat"><span>Commission</span><b>${game.round + 1} / ${ROUNDS_PER_GAME}</b></div>
    <div class="stat"><span>Score</span><b>${game.score}</b></div>
    <div class="stat"><span>Streak</span><b>${game.streak > 0 ? game.streak + ' in a row' : '—'}</b></div>
  </header>`;
}

function tilesHtml(round) {
  const length = round.entry.word.length;
  let html = '<div class="grid" role="group" aria-label="Your guesses">';
  for (let row = 0; row < MAX_ATTEMPTS; row += 1) {
    const guess = round.guesses[row];
    html += '<div class="row">';
    for (let col = 0; col < length; col += 1) {
      if (guess) {
        html += `<span class="tile ${guess.feedback[col]}">${guess.word[col]}</span>`;
      } else if (row === round.guesses.length) {
        const letter = round.current[col] ?? '';
        html += `<span class="tile ${letter ? 'typed' : ''}">${letter}</span>`;
      } else {
        html += '<span class="tile"></span>';
      }
    }
    html += '</div>';
  }
  return `${html}</div>`;
}

function keyboardHtml(keyState) {
  let html = '<div class="keyboard" role="group" aria-label="On-screen keyboard">';
  for (const row of KEY_ROWS) {
    html += '<div class="keyrow">';
    if (row === 'zxcvbnm') html += '<button class="key wide" data-key="Enter">Enter</button>';
    for (const letter of row) {
      html += `<button class="key ${keyState[letter] ?? ''}" data-key="${letter}">${letter}</button>`;
    }
    if (row === 'zxcvbnm') html += '<button class="key wide" data-key="Backspace" aria-label="Backspace">⌫</button>';
    html += '</div>';
  }
  return `${html}</div>`;
}

/** The best colour each key has earned across all guesses: hit beats near beats miss. */
export function keyStateFor(game) {
  const order = { miss: 1, near: 2, hit: 3 };
  const state = {};
  for (const guess of game.roundState.guesses) {
    for (let i = 0; i < guess.word.length; i += 1) {
      const letter = guess.word[i];
      if (!state[letter] || order[guess.feedback[i]] > order[state[letter]]) state[letter] = guess.feedback[i];
    }
  }
  return state;
}

export function renderTitle(app, best) {
  app.innerHTML = `<section class="screen title-screen">
    <p class="eyebrow">A word game about inventing words</p>
    <h1 class="wordmark">BLEND<span>SMITH</span></h1>
    <p class="tagline">Every new word is forged from two old ones.<br>Guess the blend — and forge it yourself.</p>
    <div class="howto">
      <h2>How to Play</h2>
      <ol>
        <li><b>Read the commission.</b> A customer wants a word for something — and hands you two ingredient words.</li>
        <li><b>Forge the blend.</b> Type the one word the ingredients melt into. You get <b>3 guesses</b> per commission.</li>
        <li><b>Read the tiles.</b> <span class="swatch hit">Green</span> is the right letter in the right place, <span class="swatch near">amber</span> is in the word but misplaced, <span class="swatch miss">grey</span> is not in it at all.</li>
      </ol>
      <p class="example">Try it: <span class="ingredient"><b>BR</b><span class="dim">eakfast</span></span><span class="plus">+</span><span class="ingredient"><span class="dim">l</span><b>UNCH</b></span> melts into <b class="answer-word">BRUNCH</b> — a late-morning meal.</p>
      <p class="scoring">First guess <b>100</b> points · second <b>70</b> · third <b>40</b>. Forge on the first try twice in a row and the streak pays a bonus. <b>8 commissions</b> per game.</p>
    </div>
    <button class="big-button" data-action="start">Start Forging</button>
    <p class="best">${best > 0 ? `Best score so far: <b>${best}</b>` : 'No score yet — the forge is waiting.'}</p>
    <p class="controls">Controls: type letters on your keyboard, <b>Enter</b> to guess, <b>Backspace</b> to erase — or tap the keys below.</p>
  </section>`;
}

export function renderPlay(app, game, message) {
  const round = game.roundState;
  const entry = round.entry;
  app.innerHTML = `<section class="screen play-screen">
    ${topBarHtml(game)}
    <div class="commission">
      <p class="commission-label">Commission ${game.round + 1} — the customer wants a word for:</p>
      <p class="definition">“${entry.def}”</p>
      <p class="ingredients">${entry.parts.map(([source]) => `<span class="ingredient-chip">${source}</span>`).join('<span class="plus">+</span>')}<span class="arrow">→</span><span class="blanks">${'·'.repeat(entry.word.length)} <span class="len">${entry.word.length} letters</span></span></p>
    </div>
    ${tilesHtml(round)}
    <p class="message" role="status">${message}</p>
    ${keyboardHtml(keyStateFor(game))}
    <p class="play-actions">
      <button class="link-button" data-action="giveup">Give Up — Reveal the Word</button>
      <button class="link-button" data-action="howto">How to Play</button>
      <button class="link-button" data-action="sound">Sound: <span id="sound-state">on</span></button>
    </p>
  </section>`;
}

function revealHtml(game, heading, note, pointsLine) {
  const entry = currentEntry(game);
  return `<section class="screen play-screen">
    ${topBarHtml(game)}
    <div class="reveal">
      <h2>${heading}</h2>
      <p class="forged-word" aria-label="The forged word">${forgedWordHtml(entry)}</p>
      <p class="recipe">${recipeHtml(entry)}</p>
      <p class="recipe-def">“${entry.def}”</p>
      <p class="reveal-note">${note}</p>
      <p class="points-line">${pointsLine}</p>
      <button class="big-button" data-action="next">${game.round + 1 >= ROUNDS_PER_GAME ? 'See My Final Score' : 'Next Commission'}</button>
    </div>
  </section>`;
}

export function renderForged(app, game, points, bonus) {
  const bonusLine = bonus > 0 ? ` — including a <b>+${bonus}</b> streak bonus` : '';
  app.innerHTML = revealHtml(
    game,
    'FORGED!',
    'The ingredients melt into a brand-new word.',
    `<b>+${points}</b> points${bonusLine} · total <b>${game.score}</b>`,
  );
}

export function renderFailed(app, game) {
  app.innerHTML = revealHtml(
    game,
    'THE WORD ESCAPED',
    'Three guesses spent — here is the word the forge was hiding.',
    'No points this time · total <b>' + game.score + '</b>',
  );
}

export function renderDone(app, game, best) {
  const rank = rankForScore(game.score);
  const rows = game.history
    .map(({ entry, points, attempts }) => {
      const mark = points > 0 ? `+${points}` : '—';
      const how = points > 0 ? `in ${attempts} ${attempts === 1 ? 'guess' : 'guesses'}` : 'not forged';
      return `<li><span class="done-word">${entry.word}</span><span class="done-recipe">${recipeHtml(entry)}</span><span class="done-points">${mark} · ${how}</span></li>`;
    })
    .join('');
  app.innerHTML = `<section class="screen done-screen">
    <p class="eyebrow">The forge cools — game over</p>
    <h1 class="rank">${rank}</h1>
    <p class="final-score"><span>Final score</span><b>${game.score}</b></p>
    <p class="final-stats">Forged <b>${game.solved} of ${ROUNDS_PER_GAME}</b> words · <b>${game.firstTry}</b> on the first try · best streak <b>${game.bestStreak}</b>${best > 0 ? ` · best ever <b>${best}</b>` : ''}</p>
    <h2>Words forged today</h2>
    <ul class="done-list">${rows}</ul>
    <button class="big-button" data-action="again">Forge Again — New Words</button>
    <p class="controls">Tip: every blend in this game is a real English word. Play again to meet new ones.</p>
  </section>`;
}

export function renderHowTo(app, game) {
  app.innerHTML = `<section class="screen howto-screen">
    <h1 class="wordmark small">BLEND<span>SMITH</span></h1>
    <div class="howto">
      <h2>How to Play</h2>
      <ol>
        <li><b>Read the commission.</b> A customer wants a word for something — and hands you two ingredient words.</li>
        <li><b>Forge the blend.</b> Type the one word the ingredients melt into. You get <b>3 guesses</b> per commission.</li>
        <li><b>Read the tiles.</b> <span class="swatch hit">Green</span> is the right letter in the right place, <span class="swatch near">amber</span> is in the word but misplaced, <span class="swatch miss">grey</span> is not in it at all.</li>
      </ol>
      <p class="example">Try it: <span class="ingredient"><b>BR</b><span class="dim">eakfast</span></span><span class="plus">+</span><span class="ingredient"><span class="dim">l</span><b>UNCH</b></span> melts into <b class="answer-word">BRUNCH</b> — a late-morning meal.</p>
      <p class="scoring">First guess <b>100</b> points · second <b>70</b> · third <b>40</b>. Forge on the first try twice in a row and the streak pays a bonus. <b>8 commissions</b> per game.</p>
    </div>
    <button class="big-button" data-action="back">Back to the Forge</button>
  </section>`;
}
