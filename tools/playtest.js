// BLENDSMITH interactive play test, run in the page by tools/drive.mjs.
// Plays the real UI: start, a wrong guess, the right guess, a lost round,
// give-up, the how-to overlay and the sound toggle. Returns a JSON report.
(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const WORDS = {
    'A meal eaten late in the morning, between breakfast and lunch.': 'brunch',
    'Dirty haze hanging over a city.': 'smog',
    'A hotel by the road, built for drivers.': 'motel',
    'A spoon that ends in little fork prongs.': 'spork',
    'A seminar you attend through a screen.': 'webinar',
    'A friend who secretly acts like an enemy.': 'frenemy',
    'An estimate that is mostly a guess.': 'guesstimate',
    'To calm down and unwind, all at once.': 'chillax',
    'A documentary that is faked for laughs.': 'mockumentary',
    'A TV advert so long it teaches you something.': 'infomercial',
    'So good it is both fantastic and fabulous.': 'fantabulous',
    'A deep, affectionate friendship between two men.': 'bromance',
    'A holiday you spend at home.': 'staycation',
    'Camping, but with a real bed and a lamp.': 'glamping',
    'A diary published on the internet.': 'blog',
    'A little typed face that shows a feeling.': 'emoticon',
    'Angry — because you have not eaten.': 'hangry',
    'To laugh with a snorting chuckle.': 'chortle',
    'The box that plugs your home into the internet.': 'modem',
    'Good manners, online.': 'netiquette',
    'Software built to harm your computer.': 'malware',
    'Learning disguised as play.': 'edutainment',
    'A living being with machine parts.': 'cyborg',
    'Three birds roasted one inside the other.': 'turducken',
  };
  const report = { steps: [] };
  const app = () => document.getElementById('app');
  const click = (label) => {
    const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim().includes(label));
    if (!b) return 'MISSING BUTTON: ' + label;
    b.click();
    return 'clicked: ' + label;
  };
  const key = (k) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
  const typeWord = async (w) => { for (const ch of w) { key(ch); await sleep(15); } key('Enter'); await sleep(120); };
  const wrongFor = (w) => (w[0] !== w[1] ? w[1] + w[0] + w.slice(2) : w.split('').map((c) => (c === 'z' ? 'a' : String.fromCharCode(c.charCodeAt(0) + 1))).join(''));
  const currentWord = () => {
    const def = app().querySelector('.definition')?.textContent.replace(/[“”]/g, '');
    return WORDS[def] ?? null;
  };
  const tiles = () => [...app().querySelectorAll('.tile')].map((t) => t.className.replace('tile', '').trim() || 'empty');

  report.steps.push(click('Start forging'));
  await sleep(200);
  const w1 = currentWord();
  report.round1Word = w1;
  await typeWord(wrongFor(w1));
  const t1 = tiles();
  report.afterWrongGuess = { tilesRow1: t1.slice(0, w1.length), message: app().querySelector('.message')?.textContent };
  await typeWord(w1);
  await sleep(200);
  report.afterCorrectGuess = { forgedShown: app().innerText.includes('FORGED!'), scoreText: app().querySelector('.topbar')?.innerText.replace(/\n/g, ' ') };
  report.steps.push(click('Next commission'));
  await sleep(200);
  const w2 = currentWord();
  report.round2Word = w2;
  for (let i = 0; i < 3; i += 1) await typeWord(wrongFor(w2));
  await sleep(200);
  report.afterThreeWrong = { escapedShown: app().innerText.includes('THE WORD ESCAPED'), wordShown: app().innerText.includes(w2.toUpperCase()) };
  report.steps.push(click('Next commission'));
  await sleep(200);
  const w3 = currentWord();
  report.round3Word = w3;
  report.steps.push(click('Give up'));
  await sleep(200);
  report.afterGiveUp = { escapedShown: app().innerText.includes('THE WORD ESCAPED') };
  report.steps.push(click('Next commission'));
  await sleep(200);
  report.steps.push(click('How to play'));
  await sleep(200);
  report.howToOverlay = { shown: app().innerText.includes('How to play') && app().innerText.includes('Read the commission') };
  report.steps.push(click('Back to the forge'));
  await sleep(200);
  report.backToForge = { commissionShown: !!app().querySelector('.commission') };
  report.steps.push(click('Sound:'));
  await sleep(100);
  report.soundToggle = { state: document.getElementById('sound-state')?.textContent };
  report.finalTopbar = app().querySelector('.topbar')?.innerText.replace(/\n/g, ' ');
  return report;
})()
