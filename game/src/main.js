// LETTER TIDE starts a single fixed-step simulation, reads tile and keyboard input, and lets the
// renderer keep canvas scenery and sharp DOM text in step. ?shot=... instead stages a deterministic
// screenshot scene, paints it twice, and sets window.__shotReady when the frame is complete.
import { BEST_KEY, MAX_FRAME, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE, STEP, TIDE_INTERVAL } from './config.js';
import { createRandom } from './random.js';
import { createGame } from './tide.js';
import { ACTION_DROP, ACTION_RESTART, ACTION_START, ACTION_SUBMIT, createInput } from './input.js';
import { createRenderer, TILE_COLORS } from './render.js';
import { stageShot } from './shots.js';

const TRAY_HINT = 'Click tiles or type letters, ENTER to submit, BACKSPACE to drop a letter, R restart';

const params = new URLSearchParams(window.location.search);
const requestedShot = params.get('shot');
const parsedSeed = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(parsedSeed) ? parsedSeed : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const statusElement = document.getElementById('status');
const trayElement = document.getElementById('tray');
const hudElement = document.getElementById('hud');
const renderer = createRenderer(canvas);
const game = createGame(createRandom(seed));

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // localStorage may be unavailable; the best score then lasts only for this visit.
  }
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    updateTray(game.trayWord(), game.state.trayShake);
    updateHud(scene.screen, scene.best);
    renderer.draw(game.state, scene.screen, scene.best, scene.time);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function trayTileColor(value) {
  return (TILE_COLORS[value] ?? TILE_COLORS[1])[0];
}

function collectTileFromPoint(point) {
  const tile = game.tileAt(point.x, point.y);
  if (tile) game.collectTile(tile.id);
}

function updateTray(trayWord, shake) {
  trayElement.classList.toggle('shake', shake > 0);
  trayElement.replaceChildren();
  if (!trayWord) {
    trayElement.insertAdjacentHTML('afterbegin', `<div class="tray-hint">${TRAY_HINT}</div>`);
    return;
  }
  for (const tile of game.state.tray) {
    const element = document.createElement('div');
    element.className = 'tray-tile';
    element.style.background = trayTileColor(tile.value);
    element.textContent = tile.letter;
    trayElement.append(element);
  }
}

function updateHud(screen, best) {
  const showHud = screen === SCREEN_PLAY;
  hudElement.classList.toggle('hidden', !showHud);
  trayElement.classList.toggle('hidden', screen !== SCREEN_PLAY);
  if (!showHud) return;
  const state = game.state;
  const fill = document.getElementById('tideFill');
  fill.style.transform = `scaleX(${Math.max(0, Math.min(1, state.tide.timer / TIDE_INTERVAL))})`;
  fill.classList.toggle('hidden', state.tide.warning);
  document.getElementById('timeMetric').firstChild.nodeValue = Math.ceil(state.timeLeft);
  document.getElementById('comboMetric').firstChild.nodeValue = `x${state.combo}`;
  document.getElementById('scoreMetric').firstChild.nodeValue = state.score;
  document.getElementById('scoreMetric').classList.toggle('pulse', state.scorePulse > 0);
  const caught = document.getElementById('caughtList');
  caught.textContent = state.caughtWords.length ? `CAUGHT: ${state.caughtWords.join(', ')}` : '';
  statusElement.textContent = `Playing. Score ${state.score}. Time left ${Math.ceil(state.timeLeft)} seconds. Best ${best}.`;
}

function readActionInput(input) {
  const result = { actions: input.takeActions(), letters: input.takeLetters(), clicks: input.takeTileClicks() };
  return result;
}

function runGame() {
  const input = createInput(canvas);
  const screen = { current: SCREEN_TITLE, input, best: readBest() };
  let accumulator = 0;
  let last = performance.now();

  function startRound() {
    game.reset();
    accumulator = 0;
    screen.current = SCREEN_PLAY;
  }

  function finishRound() {
    screen.current = SCREEN_END;
    if (game.state.score > screen.best) {
      screen.best = game.state.score;
      saveBest(screen.best);
    }
    statusElement.textContent = `Round over. Score ${game.state.score}. Best ${screen.best}.`;
  }

  function step() {
    game.step(STEP);
    if (game.state.timeLeft <= 0) finishRound();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const inputSnapshot = readActionInput(input);
    const actions = inputSnapshot.actions;
    if (screen.current !== SCREEN_PLAY && (actions & (ACTION_START | ACTION_SUBMIT))) startRound();
    else if (screen.current === SCREEN_PLAY && actions & ACTION_RESTART) startRound();
    else if (screen.current === SCREEN_PLAY) {
      if (actions & ACTION_DROP) game.dropLetter();
      if (actions & ACTION_SUBMIT) game.submitWord();
      for (const letter of inputSnapshot.letters) {
        const tile = game.state.tiles.find(item => item.letter === letter);
        if (tile) game.collectTile(tile.id);
      }
      for (const point of inputSnapshot.clicks) {
        collectTileFromPoint(point);
      }
      while (accumulator >= STEP && screen.current === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
    }
    if (screen.current === SCREEN_TITLE || screen.current === SCREEN_PLAY) updateTray(game.trayWord(), game.state.trayShake);
    if (screen.current === SCREEN_TITLE) trayElement.classList.add('hidden');
    updateHud(screen.current, screen.best);
    renderer.draw(game.state, screen.current, screen.best, now / 1000);
  }

  requestAnimationFrame(frame);
}

if (requestedShot) runShot(requestedShot);
else runGame();
