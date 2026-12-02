// BLENDSMITH's state: one game is a deck of commissions, each a word to
// forge from its ingredients. A commission allows three guesses; the
// score rewards early solves and a streak of first-try forges.
import { WORDS } from './words.js';
import { createRandom, shuffled } from './random.js';
import { pointsForAttempt, scoreGuess } from './feedback.js';

export const ROUNDS_PER_GAME = 8;
export const MAX_ATTEMPTS = 3;
export const DEFAULT_SEED = 20261202;

/** A fresh game: the deck is shuffled by `seed`, the first commission dealt. */
export function newGame(seed = DEFAULT_SEED) {
  const deck = shuffled(WORDS, createRandom(seed)).slice(0, ROUNDS_PER_GAME);
  return {
    seed,
    deck,
    round: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    firstTry: 0,
    phase: 'title', // title | play | forged | failed | done
    roundState: freshRound(deck[0]),
    history: [],
  };
}

function freshRound(entry) {
  return {
    entry,
    guesses: [],
    current: '',
    attemptsLeft: MAX_ATTEMPTS,
    points: 0,
    solved: false,
  };
}

/** The commission the player is forging now. */
export function currentEntry(game) {
  return game.deck[game.round];
}

/** Start playing the first commission. */
export function startGame(game) {
  game.phase = 'play';
  game.roundState = freshRound(game.deck[0]);
  return game;
}

/** Type one letter into the current guess. Returns false when the row is full. */
export function typeLetter(game, letter) {
  const round = game.roundState;
  if (game.phase !== 'play' || round.current.length >= round.entry.word.length) return false;
  round.current += letter.toLowerCase();
  return true;
}

/** Delete the last typed letter. */
export function eraseLetter(game) {
  const round = game.roundState;
  if (game.phase !== 'play' || round.current.length === 0) return false;
  round.current = round.current.slice(0, -1);
  return true;
}

/**
 * Submit the typed guess. Returns an object describing the outcome:
 * { ok, solved, points, feedback } — or { ok: false, reason } when the
 * guess is too short or the round is not in play.
 */
export function submitGuess(game) {
  const round = game.roundState;
  if (game.phase !== 'play') return { ok: false, reason: 'not playing' };
  const guess = round.current.toLowerCase();
  if (guess.length !== round.entry.word.length) {
    return { ok: false, reason: `a ${round.entry.word.length}-letter word` };
  }
  const feedback = scoreGuess(guess, round.entry.word);
  const attempt = round.guesses.length + 1;
  round.guesses.push({ word: guess, feedback });
  round.current = '';
  if (guess === round.entry.word) {
    round.solved = true;
    const base = pointsForAttempt(attempt);
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const bonus = attempt === 1 && game.streak > 1 ? 10 * (game.streak - 1) : 0;
    round.points = base + bonus;
    game.score += round.points;
    game.solved += 1;
    if (attempt === 1) game.firstTry += 1;
    game.phase = 'forged';
    game.history.push({ entry: round.entry, points: round.points, attempts: attempt });
    return { ok: true, solved: true, points: round.points, feedback, bonus };
  }
  game.streak = 0;
  round.attemptsLeft -= 1;
  if (round.attemptsLeft === 0) {
    game.phase = 'failed';
    game.history.push({ entry: round.entry, points: 0, attempts: attempt });
  }
  return { ok: true, solved: false, points: 0, feedback };
}

/** Give up on this commission: the answer is revealed, no points. */
export function giveUp(game) {
  if (game.phase !== 'play') return false;
  const round = game.roundState;
  game.streak = 0;
  game.phase = 'failed';
  game.history.push({ entry: round.entry, points: 0, attempts: round.guesses.length });
  return true;
}

/** Move on to the next commission, or to the final screen after the last. */
export function nextRound(game) {
  if (game.round + 1 >= ROUNDS_PER_GAME) {
    game.phase = 'done';
    return game;
  }
  game.round += 1;
  game.phase = 'play';
  game.roundState = freshRound(game.deck[game.round]);
  return game;
}

/** Play again with a fresh deck: a new seed, so the commissions differ. */
export function playAgain(game) {
  return newGame((Date.now() % 2147483647) | 0);
}
