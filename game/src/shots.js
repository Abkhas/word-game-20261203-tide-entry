import { ROUND_SECONDS, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE, STEP } from './config.js';
import { LETTER_VALUES } from './words.js';

const PLAY_STEPS = 9;
const TIDE_STEPS = 16;
const END_STEPS = ROUND_SECONDS;
const START_STEPS = 0;

const PLAY_WAVE = ['W', 'A', 'V', 'E'];
const TIDE_SAVED_WORDS = ['WAVE', 'BLUFF', 'BOOST'];

export function stageShot(name, game) {
  const screen = name === 'play' || name === 'tide' ? SCREEN_PLAY : name === 'end' ? SCREEN_END : SCREEN_TITLE;
  const steps = name === 'play' ? PLAY_STEPS : name === 'tide' ? TIDE_STEPS : name === 'end' ? END_STEPS : START_STEPS;
  game.reset();
  for (let stepIndex = 0; stepIndex < steps / STEP; stepIndex += 1) {
    game.step(STEP);
  }

  if (name === 'play') {
    game.stageWord('cake', null, 2);
    for (let index = 0; index < PLAY_WAVE.length; index += 1) {
      const tile = game.state.tiles[index];
      const letter = PLAY_WAVE[index];
      tile.letter = letter;
      tile.value = LETTER_VALUES[letter];
      game.collectTile(tile.id);
    }
  } else if (name === 'tide') {
    game.state.tide.wave = 1.35;
    game.stageWord('boost', null, 3);
    game.state.score = 250;
  } else if (name === 'end') {
    game.state.caughtWords = [...TIDE_SAVED_WORDS];
    game.state.bestWord = { word: 'BOOST', score: 115 };
    game.state.score = 910;
    game.state.message = null;
    game.state.tide.wave = 0;
    game.state.tide.timer = 18;
  }

  if (name === 'play') game.state.tide.timer = 9;
  if (name === 'tide') game.state.tide.timer = 2;
  game.state.combo = name === 'play' ? 2 : name === 'tide' ? 3 : name === 'end' ? 4 : 1;
  game.state.timeLeft = ROUND_SECONDS - steps;
  return { screen, best: 625, time: 2.2 };
}
