export const ACTION_SUBMIT = 1;
export const ACTION_DROP = 1 << 1;
export const ACTION_RESTART = 1 << 2;
export const ACTION_START = 1 << 3;

export function createInput(canvas) {
  let actions = 0;
  let typedLetters = [];
  let tileClicks = [];

  const keyActions = {
    Enter: ACTION_SUBMIT,
    Backspace: ACTION_DROP,
    r: ACTION_RESTART,
    R: ACTION_RESTART,
    ' ': ACTION_START,
  };

  function onKeyDown(event) {
    const action = keyActions[event.key];
    if (action) {
      actions |= action;
      if (event.key !== ' ') event.preventDefault();
      return;
    }
    if (/^[a-zA-Z]$/.test(event.key)) typedLetters.push(event.key.toUpperCase());
  }

  function toCanvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function onPointerDown(event) {
    const point = toCanvasPoint(event);
    tileClicks.push(point);
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('keydown', onKeyDown);

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeLetters() {
      const taken = typedLetters;
      typedLetters = [];
      return taken;
    },
    takeTileClicks() {
      const taken = tileClicks;
      tileClicks = [];
      return taken;
    },
    detach() {
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    },
  };
}
