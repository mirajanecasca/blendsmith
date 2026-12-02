// BLENDSMITH's word list: every commission is one real portmanteau word,
// forged from two (or three) ingredient words. Each part names the source
// word and the slice of it the blend keeps: [source, start, length].
// The definitions are written for this game, in my own words.
export const WORDS = [
  { word: 'brunch', parts: [['breakfast', 0, 2], ['lunch', 1, 4]], def: 'A meal eaten late in the morning, between breakfast and lunch.' },
  { word: 'smog', parts: [['smoke', 0, 2], ['fog', 1, 2]], def: 'Dirty haze hanging over a city.' },
  { word: 'motel', parts: [['motor', 0, 2], ['hotel', 2, 3]], def: 'A hotel by the road, built for drivers.' },
  { word: 'spork', parts: [['spoon', 0, 2], ['fork', 1, 3]], def: 'A spoon that ends in little fork prongs.' },
  { word: 'webinar', parts: [['web', 0, 3], ['seminar', 3, 4]], def: 'A seminar you attend through a screen.' },
  { word: 'frenemy', parts: [['friend', 0, 2], ['enemy', 0, 5]], def: 'A friend who secretly acts like an enemy.' },
  { word: 'guesstimate', parts: [['guess', 0, 4], ['estimate', 1, 7]], def: 'An estimate that is mostly a guess.' },
  { word: 'chillax', parts: [['chill', 0, 5], ['relax', 3, 2]], def: 'To calm down and unwind, all at once.' },
  { word: 'mockumentary', parts: [['mock', 0, 4], ['documentary', 3, 8]], def: 'A documentary that is faked for laughs.' },
  { word: 'infomercial', parts: [['information', 0, 4], ['commercial', 3, 7]], def: 'A TV advert so long it teaches you something.' },
  { word: 'fantabulous', parts: [['fantastic', 0, 4], ['fabulous', 1, 7]], def: 'So good it is both fantastic and fabulous.' },
  { word: 'bromance', parts: [['brother', 0, 3], ['romance', 2, 5]], def: 'A deep, affectionate friendship between two men.' },
  { word: 'staycation', parts: [['stay', 0, 4], ['vacation', 2, 6]], def: 'A holiday you spend at home.' },
  { word: 'glamping', parts: [['glamorous', 0, 4], ['camping', 3, 4]], def: 'Camping, but with a real bed and a lamp.' },
  { word: 'blog', parts: [['web', 2, 1], ['log', 0, 3]], def: 'A diary published on the internet.' },
  { word: 'emoticon', parts: [['emotion', 0, 4], ['icon', 0, 4]], def: 'A little typed face that shows a feeling.' },
  { word: 'hangry', parts: [['hungry', 0, 1], ['angry', 0, 5]], def: 'Angry — because you have not eaten.' },
  { word: 'chortle', parts: [['chuckle', 0, 2], ['snort', 2, 3], ['chuckle', 5, 2]], def: 'To laugh with a snorting chuckle.' },
  { word: 'modem', parts: [['modulator', 0, 2], ['demodulator', 0, 3]], def: 'The box that plugs your home into the internet.' },
  { word: 'netiquette', parts: [['network', 0, 3], ['etiquette', 2, 7]], def: 'Good manners, online.' },
  { word: 'malware', parts: [['malicious', 0, 3], ['software', 4, 4]], def: 'Software built to harm your computer.' },
  { word: 'edutainment', parts: [['education', 0, 3], ['entertainment', 5, 8]], def: 'Learning disguised as play.' },
  { word: 'cyborg', parts: [['cybernetic', 0, 3], ['organism', 0, 3]], def: 'A living being with machine parts.' },
  { word: 'turducken', parts: [['turkey', 0, 3], ['duck', 0, 4], ['chicken', 5, 2]], def: 'Three birds roasted one inside the other.' },
];

/** The kept slice of one ingredient part, as a plain string. */
export function keptSlice(part) {
  const [source, start, length] = part;
  return source.slice(start, start + length);
}

/** True when the word is exactly the kept slices joined in order. */
export function wordMatchesParts(entry) {
  return entry.parts.map(keptSlice).join('') === entry.word;
}
