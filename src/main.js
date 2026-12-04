import { PinguKartGame } from './game.js';

const canvas = document.getElementById('game-canvas');
const game = new PinguKartGame(canvas);

window.addEventListener('beforeunload', () => {
  game.dispose();
});
