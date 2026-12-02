// The screenshot scenes behind ?shot=start|play|forged|end. Each one plays
// the real game forward from a fresh deck with the same seed, steered by a
// small autopilot that types real guesses through the game's own
// submitGuess, so every frame is what a short game really looks like and
// the same seed always gives the same frame.
import { newGame, startGame, submitGuess, nextRound, typeLetter } from './game.js';

/** Type a whole word, letter by letter, then submit it. */
function typeWord(game, word) {
  for (const letter of word) typeLetter(game, letter);
  return submitGuess(game);
}

/**
 * Set `game` to the named scene (start, play, forged or end; any other name
 * is start) and return the fresh game to render.
 */
export function stageShot(name, seed) {
  const game = newGame(seed);
  if (name !== 'play' && name !== 'forged' && name !== 'end') return game;
  startGame(game);
  const first = game.deck[0];
  if (name === 'play') {
    // A near-miss guess first, so the tiles show real feedback, then the
    // start of the winning word typed into the next row.
    typeWord(game, wrongGuessFor(first.word));
    for (const letter of first.word.slice(0, 4)) typeLetter(game, letter);
    return game;
  }
  if (name === 'forged') {
    // The same near-miss, then the forge itself, through the real rules.
    typeWord(game, wrongGuessFor(first.word));
    typeWord(game, first.word);
    return game;
  }
  // The end scene: play all eight commissions through the real rules —
  // two first-try forges, three second-try, one third-try, one lost word,
  // then the final screen with a real score.
  const tries = [1, 1, 2, 2, 3, 0, 1, 2];
  for (let round = 0; round < 8; round += 1) {
    const entry = game.deck[round];
    const want = tries[round];
    if (want === 0) {
      // Lose this commission on purpose: three wrong guesses.
      for (let i = 0; i < 3; i += 1) typeWord(game, wrongGuessFor(entry.word));
    } else {
      for (let i = 1; i < want; i += 1) typeWord(game, wrongGuessFor(entry.word));
      typeWord(game, entry.word);
    }
    if (round < 7) nextRound(game);
  }
  // The last commission's button takes the player to the final screen.
  nextRound(game);
  return game;
}

/**
 * A wrong guess of the right length for a word: the word with its first
 * two letters swapped, falling back to a shifted alphabet when that would
 * still spell the word (very short words).
 */
export function wrongGuessFor(word) {
  if (word.length >= 2 && word[0] !== word[1]) {
    return word[1] + word[0] + word.slice(2);
  }
  return word
    .split('')
    .map((letter) => (letter === 'z' ? 'a' : String.fromCharCode(letter.charCodeAt(0) + 1)))
    .join('');
}
