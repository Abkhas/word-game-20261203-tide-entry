import { ROUND_SECONDS, SAVED_BONUS, SAVED_WINDOW_SECONDS, TILE_COUNT, TILE_SIZE, TIDE_INTERVAL, WARNING_SECONDS, WAVE_SECONDS, COMBO_STEPS } from './config.js';
import { LETTER_VALUES, isWord, wordScore } from './words.js';

const LETTER_POOL = Object.entries(LETTER_VALUES).flatMap(([letter, value]) => Array.from({ length: value === 1 ? 7 : value === 2 ? 5 : value === 3 ? 3 : 2 }, () => letter));

let nextTileId = 1;

function makeTile(random, id, x, targetY, delay) {
  const letter = random.pick(LETTER_POOL);
  return {
    id,
    letter,
    value: LETTER_VALUES[letter],
    x,
    y: 120,
    targetY,
    delay,
    vx: random.range(-14, 14),
    sway: random.range(0, Math.PI * 2),
    angle: random.range(-0.2, 0.2),
  };
}

export function createGame(random) {
  const state = {
    timeLeft: ROUND_SECONDS,
    score: 0,
    combo: COMBO_STEPS[0],
    tiles: [],
    tray: [],
    caughtWords: [],
    bestWord: null,
    message: null,
    trayShake: 0,
    tide: { timer: TIDE_INTERVAL, wave: 0, warning: false },
    scorePulse: 0,
  };

  function washInTiles() {
    state.tiles = [];
    for (let index = 0; index < TILE_COUNT; index += 1) {
      const x = 90 + (index % 5) * 210 + random.range(-35, 35);
      const targetY = 410 + Math.floor(index / 5) * 72 + random.range(-15, 15);
      state.tiles.push(makeTile(random, nextTileId++, x, targetY, index * 0.05 + random.range(0, 0.15)));
    }
  }

  function reset() {
    state.timeLeft = ROUND_SECONDS;
    state.score = 0;
    state.combo = COMBO_STEPS[0];
    state.tiles = [];
    state.tray = [];
    state.caughtWords = [];
    state.bestWord = null;
    state.message = null;
    state.trayShake = 0;
    state.tide.timer = TIDE_INTERVAL;
    state.tide.wave = 0;
    state.tide.warning = false;
    state.scorePulse = 0;
    washInTiles();
  }

  function trayWord() {
    return state.tray.map(tile => tile.letter).join('');
  }

  function collectTile(tileId) {
    const tile = state.tiles.find(item => item.id === tileId);
    if (!tile || state.timeLeft <= 0 || state.tide.wave > 0) return false;
    state.tiles = state.tiles.filter(item => item.id !== tileId);
    state.tray.push(tile);
    return true;
  }

  function dropLetter() {
    const tile = state.tray.pop();
    if (tile) state.tiles.push(tile);
  }

  function submitWord() {
    if (state.timeLeft <= 0 || state.tray.length === 0) return null;
    const word = trayWord();
    const returned = state.tray;
    if (!isWord(word)) {
      state.tray = [];
      state.tiles.push(...returned);
      state.trayShake = 0.4;
      state.message = { text: 'NOT A WORD', tone: 'bad', age: 0 };
      return null;
    }
    if (state.caughtWords.includes(word)) {
      state.tray = [];
      state.tiles.push(...returned);
      state.trayShake = 0.4;
      state.message = { text: 'ALREADY CAUGHT', tone: 'bad', age: 0 };
      return null;
    }

    const multiplier = state.combo;
    const earned = wordScore(word, multiplier);
    const saved = state.tide.timer <= SAVED_WINDOW_SECONDS ? SAVED_BONUS : 0;
    const total = earned + saved;
    state.score += total;
    state.caughtWords.push(word.toUpperCase());
    if (!state.bestWord || total > state.bestWord.score) {
      state.bestWord = { word: word.toUpperCase(), score: total };
    }
    state.combo = COMBO_STEPS[Math.min(COMBO_STEPS.length - 1, COMBO_STEPS.indexOf(state.combo) + 1)];
    state.message = {
      text: `+${total}`,
      detail: `COMBO x${multiplier}${saved ? ' SAVED FROM THE TIDE' : ''}`,
      tone: 'good',
      age: 0,
    };
    state.scorePulse = 0.5;
    state.tray = [];
    return { word, earned, saved, total };
  }

  function step(dt) {
    if (state.timeLeft > 0) state.timeLeft = Math.max(0, state.timeLeft - dt);
    state.trayShake = Math.max(0, state.trayShake - dt);
    state.scorePulse = Math.max(0, state.scorePulse - dt);
    if (state.message) {
      state.message.age += dt;
      if (state.message.age > 2.2) state.message = null;
    }

    if (state.timeLeft <= 0) return;

    state.tide.timer -= dt;
    state.tide.warning = state.tide.timer <= WARNING_SECONDS;
    if (state.tide.timer <= 0) {
      state.tide.wave = WAVE_SECONDS;
      state.tide.timer = TIDE_INTERVAL;
      state.combo = COMBO_STEPS[0];
      washInTiles();
    }
    if (state.tide.wave > 0) state.tide.wave = Math.max(0, state.tide.wave - dt);

    for (const tile of state.tiles) {
      if (tile.delay > 0) {
        tile.delay -= dt;
        continue;
      }
      tile.y += Math.max(0, (tile.targetY - tile.y) * dt * 1.5) + dt * 14;
      tile.y = Math.min(tile.targetY, tile.y);
      tile.sway += dt * 0.7;
      tile.x += tile.vx * dt;
      tile.angle = Math.sin(tile.sway) * 0.14;
      if (tile.x < 70 || tile.x > 1210) tile.vx *= -1;
      tile.x = Math.max(70, Math.min(1210, tile.x));
    }
  }

  function tileAt(x, y) {
    const radius = TILE_SIZE / 2 + 8;
    for (const tile of [...state.tiles].reverse()) {
      if ((tile.x - x) ** 2 + (tile.y - y) ** 2 <= radius ** 2) return tile;
    }
    return null;
  }

  function stageWord(word, earned = null, multiplier = null) {
    const saved = state.tide.timer <= SAVED_WINDOW_SECONDS ? SAVED_BONUS : 0;
    const normalizedWord = word.toUpperCase();
    const earnedScore = earned === null ? wordScore(normalizedWord, multiplier ?? state.combo) : earned;
    const total = earnedScore + saved;
    state.score += total;
    state.bestWord = { word: normalizedWord, score: total };
    state.caughtWords.push(normalizedWord);
    if (multiplier !== null) state.combo = multiplier;
    state.message = { text: `+${total}`, detail: `COMBO x${multiplier ?? state.combo}${saved ? ' SAVED FROM THE TIDE' : ''}`, tone: 'good', age: 0.3 };
    state.scorePulse = 0.5;
    return total;
  }

  return { state, reset, step, trayWord, collectTile, dropLetter, submitWord, tileAt, stageWord };
}
