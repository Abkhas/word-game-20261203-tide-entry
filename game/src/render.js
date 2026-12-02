import { BEACH, WAVE_SECONDS } from './config.js';

export const TILE_COLORS = {
  1: ['#68d0b0', '#1d6b5e'],
  2: ['#f5b45f', '#97521c'],
  3: ['#7fa9f7', '#2b4f8c'],
  5: ['#f28fa8', '#8c2c46'],
};

const CONTROLS = 'Click tiles or type letters, ENTER to submit, BACKSPACE to drop a letter, R restart';

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  let waveSeed = 0;

  function drawBackground(time, waveProgress) {
    const sky = context.createLinearGradient(0, 0, 0, BEACH.waterHeight);
    sky.addColorStop(0, '#392a55');
    sky.addColorStop(0.55, '#6d5382');
    sky.addColorStop(1, '#e07863');
    context.fillStyle = sky;
    context.fillRect(0, 0, BEACH.width, BEACH.waterHeight + 46);

    context.fillStyle = 'rgba(255, 244, 214, .85)';
    context.beginPath();
    context.arc(1030, 128, 53, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#163e4a';
    context.fillRect(0, 300, BEACH.width, 40);

    const sea = context.createLinearGradient(0, 300, 0, 430);
    sea.addColorStop(0, '#0b3d4f');
    sea.addColorStop(1, '#14606a');
    context.fillStyle = sea;
    context.fillRect(0, 316, BEACH.width, 118);

    context.strokeStyle = 'rgba(224,255,240,.35)';
    context.lineWidth = 3;
    for (let index = 0; index < 8; index += 1) {
      context.beginPath();
      for (let x = 0; x <= BEACH.width; x += 32) {
        const y = 330 + index * 10 + Math.sin(x / 88 + time * 0.8 + index) * 5;
        if (x === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
    }

    const sand = context.createLinearGradient(0, 420, 0, BEACH.height);
    sand.addColorStop(0, '#e9c394');
    sand.addColorStop(1, '#b88059');
    context.fillStyle = sand;
    context.fillRect(0, 424, BEACH.width, BEACH.height - 424);

    const surge = Math.max(0, waveProgress) * 52;
    context.fillStyle = 'rgba(20,96,106,.74)';
    context.beginPath();
    context.moveTo(0, 424 + surge);
    for (let x = 0; x <= BEACH.width; x += 40) {
      context.lineTo(x, 424 + Math.sin(x / 120 + time * 2 + waveSeed) * 11 + surge);
    }
    context.lineTo(BEACH.width, 424);
    context.lineTo(0, 424);
    context.closePath();
    context.fill();
  }

  function roundTile(tile, time) {
    const colors = TILE_COLORS[tile.value] ?? TILE_COLORS[1];
    context.save();
    context.translate(tile.x, tile.y);
    context.rotate(Math.sin(time * 0.8 + tile.sway) * 0.08 + tile.angle);
    context.fillStyle = 'rgba(0,0,0,.21)';
    context.beginPath();
    context.ellipse(4, 18, 28, 9, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = colors[1];
    roundRect(-28, -28, 56, 56, 16);
    context.fillStyle = colors[0];
    roundRect(-25, -25, 50, 50, 14);
    context.fillStyle = 'rgba(255,255,255,.5)';
    context.fillRect(-19, -21, 38, 7);
    context.fillStyle = '#fff6dc';
    context.font = '700 32px system-ui, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(tile.letter, 0, 1);
    context.font = '700 13px system-ui, sans-serif';
    context.fillText(tile.value, 19, 20);
    context.restore();
  }

  function roundRect(x, y, width, height, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + width, y, x + width, y + height, radius);
    context.arcTo(x + width, y + height, x, y + height, radius);
    context.arcTo(x, y + height, x, y, radius);
    context.arcTo(x, y, x + width, y, radius);
    context.closePath();
    context.fill();
  }

  function panel(x, y, width, height, radius = 20) {
    context.fillStyle = 'rgba(18,32,42,.76)';
    roundRect(x, y, width, height, radius);
    context.strokeStyle = 'rgba(255,230,190,.2)';
    context.stroke();
  }

  function text(value, x, y, size, color, align = 'center', weight = 800) {
    context.fillStyle = color;
    context.font = `${weight} ${size}px system-ui, sans-serif`;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function drawTitle(state, best) {
    drawBackground(0, 0);
    panel(150, 92, 980, 486);
    text('LETTER TIDE', 640, 205, 100, '#fff3d0');
    text('The sea gives you the letters — and takes them back. Spell before the tide turns.', 640, 260, 29, '#dceae7');
    text('HOW TO PLAY', 640, 333, 28, '#ffd18a');
    const rules = [
      'Sea-glass tiles wash in and drift across the dusk sand.',
      'Collect them into a valid word, then submit to score: value sum × length × combo.',
      'Back-to-back words raise the combo x1, x2, x3, x4; a wave resets it.',
      'Every unclaimed tile is swept away when the tide turns. Invalid words score nothing.',
    ];
    rules.forEach((rule, index) => text(rule, 640, 382 + index * 38, 23, '#f2f7ef', 'center', 500));
    text(`BEST: ${best}`, 640, 554, 31, '#8ce8c8');
  }

  function drawPlay(state, time, waveProgress) {
    drawBackground(time, waveProgress);
    state.tiles.forEach(tile => roundTile(tile, time));
    if (state.tide.warning) text('HIGH TIDE', 640, 115, 54 + Math.sin(time * 9) * 5, '#ffe7a5');
    if (state.message?.tone === 'good' && state.message.detail?.includes('SAVED')) {
      text(state.message.detail, 640, 185, 38, '#a7f3d0');
      text(state.message.text, 640, 260, 92, '#fff4d0');
    } else if (state.message) {
      text(state.message.text, 640, 190, 48, state.message.tone === 'bad' ? '#ffb5a6' : '#fff4d0');
    }
  }

  function drawEnd(state, best) {
    drawBackground(0, 0);
    panel(170, 82, 940, 516);
    text('ROUND OVER', 640, 162, 54, '#ffd18a');
    text(state.score, 640, 272, 112, '#fff4d0');
    text(`BEST SCORE ${Math.max(best, state.score)}`, 640, 323, 28, '#8ce8c8');
    text(`BEST WORD ${state.bestWord ? `${state.bestWord.word} · +${state.bestWord.score}` : 'NONE'}`, 640, 378, 29, '#f2f7ef');
    const words = state.caughtWords.length ? state.caughtWords.join(', ') : 'No words caught.';
    text(words.slice(0, 85), 640, 435, 24, '#dceae7', 'center', 500);
    const rank = state.score >= 900 ? 'WORD SAILOR' : state.score >= 400 ? 'TIDE RUNNER' : 'BEACHCOMBER';
    text(rank, 640, 522, 48, '#a7f3d0');
  }

  function draw(state, screen, best, time = 0) {
    canvas.width = BEACH.width;
    canvas.height = BEACH.height;
    waveSeed = time * 0.5;
    if (screen === 'play') drawPlay(state, time, state.tide.wave / WAVE_SECONDS);
    else if (screen === 'end') drawEnd(state, best);
    else drawTitle(state, best);
  }

  return { draw };
}
