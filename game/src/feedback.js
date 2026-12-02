// Letter-by-letter feedback for one guess, the way a word-guessing game
// colours its tiles: 'hit' is the right letter in the right place, 'near'
// is a letter of the answer in the wrong place, 'miss' is not in the
// answer at all. The two passes handle repeated letters honestly: a
// letter can only be marked 'near' as many times as the answer holds it
// once its hits are taken.
export function scoreGuess(guess, answer) {
  const result = new Array(guess.length).fill('miss');
  const left = {};
  for (let i = 0; i < answer.length; i += 1) {
    if (guess[i] === answer[i]) {
      result[i] = 'hit';
    } else {
      left[answer[i]] = (left[answer[i]] ?? 0) + 1;
    }
  }
  for (let i = 0; i < guess.length; i += 1) {
    if (result[i] !== 'hit' && (left[guess[i]] ?? 0) > 0) {
      result[i] = 'near';
      left[guess[i]] -= 1;
    }
  }
  return result;
}

/** Points for solving a commission on the given attempt (1-based). */
export function pointsForAttempt(attempt) {
  return [100, 70, 40][attempt - 1] ?? 0;
}

/** Rank title for a finished game, by total score. */
export function rankForScore(score) {
  if (score >= 750) return 'MASTER WORDSMITH';
  if (score >= 600) return 'JOURNEYMAN FORGER';
  if (score >= 400) return 'APPRENTICE SMITH';
  if (score >= 200) return 'WORD TINKERER';
  return 'CURIOUS APPRENTICE';
}
