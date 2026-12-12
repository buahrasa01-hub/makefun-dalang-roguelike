// DALANG — Bayangan Terakhir. Entry point: scale the 1280x720 kelir stage.
import { init } from './ui.js';

const stage = document.getElementById('stage');
function fit() {
  const s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `scale(${s})`;
  stage.style.marginTop = `${Math.max(0, (window.innerHeight - 720 * s) / 2)}px`;
}
window.addEventListener('resize', fit);
fit();
init(stage);
