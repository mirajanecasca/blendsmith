// BLENDSMITH's wiring: keyboard and mouse input, the screen the game is
// on, and the message line. The game itself lives in game.js; this file
// only connects it to the page. A ?shot= scene (start, play, forged, end)
// stages a real game state for a screenshot instead of the title screen.
import { newGame, startGame, typeLetter, eraseLetter, submitGuess, giveUp, nextRound, playAgain, DEFAULT_SEED } from './game.js';
import { renderTitle, renderPlay, renderForged, renderFailed, renderDone, renderHowTo } from './render.js';
import { stageShot } from './shots.js';
import { isMuted, playFail, playForge, playHit, playKey, setMuted } from './sound.js';

const app = document.getElementById('app');
const statusLine = document.getElementById('status');
const BEST_KEY = 'blendsmith-best';

let game = newGame(DEFAULT_SEED);
let message = 'Type your first guess — the tiles will tell you how close it is.';
let scene = null; // 'howto' while the rules overlay is open, else null
let best = 0;
try {
  best = Number(window.localStorage.getItem(BEST_KEY) ?? 0) || 0;
} catch {
  best = 0;
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? DEFAULT_SEED) || DEFAULT_SEED;
if (shot) {
  game = stageShot(shot, seed);
  if (game.phase === 'play' && game.roundState.guesses.length > 0) {
    const last = game.roundState.guesses[game.roundState.guesses.length - 1];
    const hits = last.feedback.filter((mark) => mark === 'hit').length;
    message = `${hits} ${hits === 1 ? 'letter' : 'letters'} in the right place — ${game.roundState.attemptsLeft} ${game.roundState.attemptsLeft === 1 ? 'guess' : 'guesses'} left.`;
  }
  if (game.phase === 'done') {
    best = Math.max(best, game.score);
  }
  window.__shotReady = true;
}

function announce(text) {
  statusLine.textContent = text;
}

function draw() {
  if (scene === 'howto') {
    renderHowTo(app, game);
    return;
  }
  if (game.phase === 'title') renderTitle(app, best);
  else if (game.phase === 'play') renderPlay(app, game, message);
  else if (game.phase === 'forged') {
    // A first-try forge pays 100 plus a streak bonus; later tries pay less.
    const last = game.history[game.history.length - 1];
    const bonus = last && last.attempts === 1 ? last.points - 100 : 0;
    renderForged(app, game, game.roundState.points, bonus);
  }
  else if (game.phase === 'failed') renderFailed(app, game);
  else renderDone(app, game, best);
  const soundState = document.getElementById('sound-state');
  if (soundState) soundState.textContent = isMuted() ? 'off' : 'on';
}

function saveBest() {
  if (game.score > best) {
    best = game.score;
    try {
      window.localStorage.setItem(BEST_KEY, String(best));
    } catch {
      // Private mode or no storage: the score still shows this session.
    }
  }
}

function onGuess(result) {
  if (!result.ok) {
    message = `That guess is ${result.reason} — keep typing.`;
    draw();
    return;
  }
  if (result.solved) {
    playForge();
    message = 'Forged! The ingredients melt into a brand-new word.';
    announce(`Forged! ${game.roundState.entry.word}, ${result.points} points.`);
    saveBest();
  } else if (game.phase === 'failed') {
    playFail();
    message = `Out of guesses — the word was ${game.roundState.entry.word.toUpperCase()}.`;
    announce(message);
  } else {
    const hits = result.feedback.filter((mark) => mark === 'hit').length;
    playHit();
    message = hits > 0
      ? `${hits} ${hits === 1 ? 'letter' : 'letters'} in the right place — ${game.roundState.attemptsLeft} ${game.roundState.attemptsLeft === 1 ? 'guess' : 'guesses'} left.`
      : `No letter in the right place yet — ${game.roundState.attemptsLeft} ${game.roundState.attemptsLeft === 1 ? 'guess' : 'guesses'} left.`;
    announce(message);
  }
  draw();
}

function handleKey(key) {
  if (game.phase === 'title' && (key === 'Enter' || key === ' ')) {
    startGame(game);
    message = 'Type your first guess — the tiles will tell you how close it is.';
    draw();
    return;
  }
  if (game.phase === 'done' && key === 'Enter') {
    game = playAgain(game);
    message = 'A fresh deck of commissions — type your first guess.';
    draw();
    return;
  }
  if (game.phase !== 'play') return;
  if (key === 'Enter') {
    onGuess(submitGuess(game));
  } else if (key === 'Backspace') {
    if (eraseLetter(game)) {
      playKey();
      draw();
    }
  } else if (/^[a-zA-Z]$/.test(key)) {
    if (typeLetter(game, key)) {
      playKey();
      draw();
    }
  }
}

document.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (scene === 'howto' && (event.key === 'Escape' || event.key === 'Enter')) {
    scene = null;
    draw();
    return;
  }
  handleKey(event.key);
  if (game.phase === 'play' && /^[a-zA-Z]$/.test(event.key)) event.preventDefault();
});

app.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.key) {
    handleKey(button.dataset.key);
    return;
  }
  const action = button.dataset.action;
  if (action === 'start') {
    startGame(game);
    message = 'Type your first guess — the tiles will tell you how close it is.';
    draw();
  } else if (action === 'next') {
    nextRound(game);
    message = 'A new commission — type your first guess.';
    draw();
  } else if (action === 'again') {
    game = playAgain(game);
    message = 'A fresh deck of commissions — type your first guess.';
    draw();
  } else if (action === 'giveup') {
    if (giveUp(game)) {
      playFail();
      message = `Given up — the word was ${game.roundState.entry.word.toUpperCase()}.`;
      announce(message);
      draw();
    }
  } else if (action === 'howto') {
    scene = 'howto';
    draw();
  } else if (action === 'back') {
    scene = null;
    draw();
  } else if (action === 'sound') {
    setMuted(!isMuted());
    draw();
  }
});

draw();
if (!shot) window.__shotReady = true;
